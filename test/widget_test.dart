// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter/foundation.dart' show defaultTargetPlatform;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:flutter_app_test/main.dart';

void main() {
  testWidgets(
    'The accessible counter can be incremented twice',
    (tester) async {
      await tester.pumpWidget(const MyApp());
      final isIOS = defaultTargetPlatform == TargetPlatform.iOS;
      final increment = find.bySemanticsIdentifier(
        isIOS ? 'Increment' : 'com.felfellabs.flutter_app_test:id/increment',
      );
      expect(increment, findsOneWidget);

      for (var value = 0; value <= 2; value++) {
        expect(find.text('$value'), findsOneWidget);
        expect(
          find.bySemanticsLabel('Nombre de clics : $value'),
          findsOneWidget,
        );
        expect(
          find.bySemanticsIdentifier('$value'),
          isIOS ? findsOneWidget : findsNothing,
        );
        if (value < 2) {
          await tester.tap(increment);
          await tester.pump();
          expect(find.text('$value'), findsNothing);
        }
      }
    },
    variant: TargetPlatformVariant({
      TargetPlatform.android,
      TargetPlatform.iOS,
    }),
  );
}
