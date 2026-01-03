import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../bloc/weather_bloc.dart';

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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Weather App')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: _cityController,
              decoration: const InputDecoration(labelText: 'City Name'),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                widget.bloc.add(FetchWeather(_cityController.text));
              },
              child: const Text('Get Weather'),
            ),
            const SizedBox(height: 16),
            BlocBuilder<WeatherBloc, WeatherState>(
              bloc: widget.bloc,
              builder: (context, state) {
                if (state is WeatherInitial) {
                  return const Text('Enter a city to get weather');
                } else if (state is WeatherLoading) {
                  return const CircularProgressIndicator();
                } else if (state is WeatherLoaded) {
                  return Column(
                    children: [
                      Text('City: ${state.weather.cityName}'),
                      Text('Temp: ${state.weather.temperature}°C'),
                      Text('Desc: ${state.weather.description}'),
                    ],
                  );
                } else if (state is WeatherError) {
                  return Text(state.message);
                }
                return const SizedBox.shrink();
              },
            ),
          ],
        ),
      ),
    );
  }
}
