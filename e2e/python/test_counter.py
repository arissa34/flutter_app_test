"""Appium smoke tests shared by the Android and iOS builds of the Flutter counter."""
import os

import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.options.ios import XCUITestOptions
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def phone():
    options = XCUITestOptions() if os.environ["FELFEL_PLATFORM"] == "iOS" else UiAutomator2Options()
    driver = webdriver.Remote(os.environ["APPIUM_URL"], options=options)
    try:
        yield driver
    finally:
        driver.quit()


def count_label(number):
    return str(number) if os.environ["FELFEL_PLATFORM"] == "iOS" else f"Nombre de clics : {number}"


def visible(driver, locator):
    return WebDriverWait(driver, 10).until(lambda phone: phone.find_element(*locator).is_displayed())


def test_initial_value(phone):
    assert visible(phone, (AppiumBy.ACCESSIBILITY_ID, count_label(0)))


def test_two_taps(phone):
    button = ((AppiumBy.ACCESSIBILITY_ID, "Increment") if os.environ["FELFEL_PLATFORM"] == "iOS"
              else (AppiumBy.ID, "com.felfellabs.flutter_app_test:id/increment"))
    for expected in [1, 2]:
        phone.find_element(*button).click()
        assert visible(phone, (AppiumBy.ACCESSIBILITY_ID, count_label(expected)))
