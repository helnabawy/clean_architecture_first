import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../bloc/weather_bloc.dart';

class WeatherPage extends StatelessWidget {
  final WeatherBloc bloc;
  const WeatherPage({super.key, required this.bloc});

  @override
  Widget build(BuildContext context) {
    final cityController = TextEditingController();
    return Scaffold(
      appBar: AppBar(title: const Text('Weather App')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: cityController,
              decoration: const InputDecoration(labelText: 'City Name'),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                bloc.add(FetchWeather(cityController.text));
              },
              child: const Text('Get Weather'),
            ),
            const SizedBox(height: 16),
            BlocBuilder<WeatherBloc, WeatherState>(
              bloc: bloc,
              builder: (context, state) {
                if (state is WeatherInitial) {
                  return const Text('Enter a city to get weather');
                } else if (state is WeatherLoading) {
                  return const CircularProgressIndicator();
                } else if (state is WeatherLoaded) {
                  return Column(
                    children: [
                      Text('City: ${state.result.data?.cityName}'),
                      Text('Temp: ${state.result.data?.temperature}°C'),
                      Text('Desc: ${state.result.data?.description}'),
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
