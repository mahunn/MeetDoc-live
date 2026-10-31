import 'package:flutter_test/flutter_test.dart';
import 'package:meetdoc_mobile/app.dart';
import 'package:meetdoc_mobile/shared/widgets/brand_logo.dart';

void main() {
  testWidgets('MeetDocApp smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const MeetDocApp());
    expect(find.byType(BrandLogo), findsOneWidget);
    expect(find.text('Welcome to MeetDoc'), findsOneWidget);
  });
}
