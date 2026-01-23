import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:wt_mobile/core/i18n/language_switcher.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_bloc.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_event.dart';
import 'package:wt_mobile/features/weather/presentation/bloc/weather_state.dart';
import 'package:wt_mobile/l10n/app_localizations.dart';

/// Weather page that displays weather information for a given city
///
/// This page allows users to search for weather by city name and displays
/// the results with proper loading, error, and success states.
class WeatherPage extends StatefulWidget {
  final WeatherBloc bloc;
  const WeatherPage({super.key, required this.bloc});

  @override
  State<WeatherPage> createState() => _WeatherPageState();
}

class _WeatherPageState extends State<WeatherPage> {
  late final TextEditingController _cityController;

  @override
  void initState() {
    super.initState();
    _cityController = TextEditingController();
  }

  @override
  void dispose() {
    _cityController.dispose();
    super.dispose();
  }

  void _handleFetchWeather() {
    final cityName = _cityController.text.trim();
    if (cityName.isEmpty) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(AppLocalizations.of(context)!.pleaseEnterCity)));
      return;
    }
    widget.bloc.add(FetchWeather(cityName));
    FocusScope.of(context).unfocus();
  }

  @override
  Widget build(BuildContext context) {
    final localizations = AppLocalizations.of(context)!;
    return Scaffold(
      appBar: AppBar(
        title: Text(localizations.weatherAppBarTitle),
        elevation: 2,
        actions: [
          const LanguageSwitcher(),
          IconButton(
            icon: const Icon(Icons.info_outline),
            onPressed: () {
              showDialog(
                context: context,
                builder: (context) => AlertDialog(
                  title: Text(localizations.aboutDialogTitle),
                  content: Text(localizations.aboutDialogContent),
                  actions: [
                    TextButton(onPressed: () => Navigator.of(context).pop(), child: Text(localizations.closeButton)),
                  ],
                ),
              );
            },
          ),
        ],
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Search section
              Card(
                elevation: 4,
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        localizations.searchWeather,
                        style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 16),
                      TextField(
                        controller: _cityController,
                        decoration: InputDecoration(
                          labelText: localizations.cityNameLabel,
                          hintText: localizations.cityNameHint,
                          border: const OutlineInputBorder(),
                          prefixIcon: const Icon(Icons.location_city),
                          suffixIcon: IconButton(
                            icon: const Icon(Icons.clear),
                            onPressed: () => _cityController.clear(),
                          ),
                        ),
                        textInputAction: TextInputAction.search,
                        onSubmitted: (_) => _handleFetchWeather(),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: _handleFetchWeather,
                        icon: const Icon(Icons.search),
                        label: Text(localizations.getWeatherButton),
                        style: ElevatedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          textStyle: const TextStyle(fontSize: 16),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Weather display section
              BlocBuilder<WeatherBloc, WeatherState>(
                bloc: widget.bloc,
                builder: (context, state) {
                  if (state is WeatherInitial) {
                    return _buildInitialWidget();
                  } else if (state is WeatherLoading) {
                    return _buildLoadingWidget();
                  } else if (state is WeatherLoaded) {
                    return _buildWeatherLoadedWidget(state.weather);
                  } else if (state is WeatherError) {
                    return _buildErrorWidget(state.message);
                  }
                  return const SizedBox.shrink();
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInitialWidget() {
    final localizations = AppLocalizations.of(context)!;
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          children: [
            Icon(Icons.cloud_outlined, size: 80, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              localizations.enterCityMessage,
              style: TextStyle(fontSize: 16, color: Colors.grey[600]),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLoadingWidget() {
    final localizations = AppLocalizations.of(context)!;
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          children: [
            const SizedBox(width: 60, height: 60, child: CircularProgressIndicator()),
            const SizedBox(height: 16),
            Text(localizations.fetchingWeather, style: TextStyle(fontSize: 16, color: Colors.grey[600])),
          ],
        ),
      ),
    );
  }

  Widget _buildWeatherLoadedWidget(dynamic weather) {
    final localizations = AppLocalizations.of(context)!;
    return Card(
      elevation: 4,
      color: Colors.blue[50],
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.location_on, color: Colors.blue[700]),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    weather.cityName,
                    style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Colors.blue[900]),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.thermostat, color: Colors.orange[700], size: 40),
                const SizedBox(width: 16),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${weather.temperature.toStringAsFixed(1)}°C',
                      style: TextStyle(fontSize: 48, fontWeight: FontWeight.bold, color: Colors.orange[900]),
                    ),
                    const SizedBox(height: 8),
                    Text(weather.description, style: TextStyle(fontSize: 18, color: Colors.grey[700])),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 24),
            const Divider(),
            const SizedBox(height: 16),
            _buildWeatherDetailRow(Icons.water_drop, localizations.humidityLabel, '${weather.humidity}%'),
            const SizedBox(height: 12),
            _buildWeatherDetailRow(Icons.air, localizations.windSpeedLabel, '${weather.windSpeed} km/h'),
          ],
        ),
      ),
    );
  }

  Widget _buildWeatherDetailRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, color: Colors.grey[600]),
        const SizedBox(width: 12),
        Text(
          label,
          style: TextStyle(fontSize: 16, color: Colors.grey[700], fontWeight: FontWeight.w500),
        ),
        const Spacer(),
        Text(
          value,
          style: TextStyle(fontSize: 16, color: Colors.grey[900], fontWeight: FontWeight.bold),
        ),
      ],
    );
  }

  Widget _buildErrorWidget(String message) {
    final localizations = AppLocalizations.of(context)!;
    return Card(
      elevation: 2,
      color: Colors.red[50],
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            Icon(Icons.error_outline, size: 60, color: Colors.red[700]),
            const SizedBox(height: 16),
            Text(
              localizations.errorTitle,
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.red[900]),
            ),
            const SizedBox(height: 8),
            Text(
              message,
              style: TextStyle(fontSize: 16, color: Colors.red[700]),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            OutlinedButton.icon(
              onPressed: () {
                widget.bloc.add(FetchWeather(_cityController.text.trim()));
              },
              icon: const Icon(Icons.refresh),
              label: Text(localizations.retryButton),
              style: OutlinedButton.styleFrom(foregroundColor: Colors.red[700]),
            ),
          ],
        ),
      ),
    );
  }
}
