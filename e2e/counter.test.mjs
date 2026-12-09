import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = new URL('../', import.meta.url);
const elementKey = 'element-6066-11e4-a52e-4f735466cecf';

const config = parse(await readFile(new URL('felfel.yaml', root), 'utf8'));
const workflow = process.env.FELFEL_TEST_WORKFLOW || 'android-appium';
const target = config.workflows[workflow]?.device_tests;
assert.ok(target, 'Workflow de tests inconnu : ' + workflow);
const concurrency = target.max_parallel ?? 2;
assert.ok(Number.isInteger(concurrency) && concurrency >= 1 && concurrency <= 32, 'max_parallel doit être un entier de 1 à 32.');

test('Compteur sur les téléphones du workflow', {concurrency}, async t => {
  assert.equal(target.framework, 'appium');
  const declared = target.devices ?? [target.device];
  const devices = process.env.FELFEL_TEST_DEVICES?.split(',').map(id => id.trim()) ?? declared;
  assert.ok(devices.length && devices.every(id => id && declared.includes(id)), 'Chaque téléphone sélectionné doit figurer dans felfel.yaml.');
  assert.equal(new Set(devices).size, devices.length, 'Chaque téléphone doit être désigné une seule fois.');
  const port = Number(process.env.APPIUM_PORT ?? 4723);
  assert.ok(Number.isInteger(port) && port > 0 && port <= 65535, 'APPIUM_PORT invalide.');
  async function request(method, path, body) {
    const response = await fetch('http://127.0.0.1:' + port + path, {
      method,
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(path === '/session' ? 120_000 : 20_000),
    });
    const { value } = await response.json();
    if (!response.ok || value?.error) throw new Error(value?.message ?? ('Appium HTTP ' + response.status));
    return value;
  }

  await Promise.all(devices.map((serial, index) => t.test(serial, async phone => {
    const ios = serial.startsWith('ios:');
    const binary = target.artifact.endsWith('.ipa') === ios ? target : target.companion;
    assert.ok(binary, 'Le workflow ne déclare aucun binaire pour ' + serial);
    const app = fileURLToPath(new URL(binary.artifact, root));
    await access(app).catch(() => { throw new Error('Compilez le binaire du workflow ou placez-le ici : ' + app); });
    const suite = JSON.parse(await readFile(new URL(binary.suite ?? target.suite, root), 'utf8'));
    assert.equal(suite.version, 1);
    assert.ok(suite.cases.length, 'La suite est vide.');
    const platform = ios ? {
      platformName: 'iOS', 'appium:automationName': 'XCUITest', 'appium:udid': serial.slice(4),
      'appium:bundleId': 'com.felfellabs.flutterAppTest',
      'appium:wdaLocalPort': 8100 + index, 'appium:mjpegServerPort': 9100 + index,
      'appium:forceAppLaunch': true,
    } : {
      platformName: 'Android', 'appium:automationName': 'UiAutomator2', 'appium:udid': serial,
      'appium:systemPort': 8200 + index, 'appium:appPackage': 'com.felfellabs.flutter_app_test.e2e',
      'appium:noSign': true,
    };
    const created = await request('POST', '/session', {
      capabilities: {
        alwaysMatch: {
          ...platform,
          'appium:app': app,
          'appium:enforceAppInstall': true,
          'appium:newCommandTimeout': 90,
        },
      },
    });
    assert.ok(created.sessionId, 'Appium n’a pas attribué de session.');
    const session = '/session/' + encodeURIComponent(created.sessionId);
    phone.after(() => request('DELETE', session));
    await request('POST', session + '/timeouts', { implicit: 5000 });
    for (const scenario of suite.cases) {
      await phone.test(scenario.name, async () => {
        for (const step of scenario.steps) {
          const element = await request('POST', session + '/element', { using: step.by, value: step.value });
          assert.ok(element[elementKey], 'Identifiant WebDriver absent pour ' + step.value);
          const path = session + '/element/' + encodeURIComponent(element[elementKey]);
          switch (step.action) {
            case 'assertVisible':
              assert.equal(await request('GET', path + '/displayed'), true, step.value);
              break;
            case 'tap':
              await request('POST', path + '/click', {});
              break;
            case 'type':
              await request('POST', path + '/value', { text: step.text });
              break;
            default:
              throw new Error('Action Appium inconnue : ' + step.action);
          }
        }
      });
    }
  })));
});
