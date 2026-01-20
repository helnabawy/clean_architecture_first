import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:wt_mobile/core/constants/supported_locales.dart';
import 'package:wt_mobile/core/i18n/language_service.dart';
import 'package:wt_mobile/core/router/app_router.dart';
import 'package:wt_mobile/l10n/app_localizations.dart';

class WtApp extends StatelessWidget {
  const WtApp({super.key});

  @override
  Widget build(BuildContext context) {
    final languageService = LanguageService();

    return StreamBuilder<Locale>(
      stream: languageService.localeStream,
      initialData: languageService.currentLocale,
      builder: (context, snapshot) {
        final locale = snapshot.data ?? SupportedLocales.english;

        return MaterialApp.router(
          title: 'WT Mobile',
          debugShowCheckedModeBanner: false,
          theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple), useMaterial3: true),
          locale: locale,
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          supportedLocales: SupportedLocales.all,
          routerConfig: appRouter,
        );
      },
    );
  }
}
