import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../flight_search/domain/entities/travel_class.dart';
import '../bloc/flight_search_bloc.dart';
import '../bloc/flight_search_event.dart';
import '../bloc/flight_search_state.dart';

/// Flight search page
///
/// Displays the flight search form and results
class FlightSearchPage extends StatelessWidget {
  const FlightSearchPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<FlightSearchBloc, FlightSearchState>(
      builder: (context, state) {
        return Scaffold(
          appBar: AppBar(title: const Text('Search Flights'), centerTitle: true),
          body: SafeArea(child: _buildBody(context, state)),
        );
      },
    );
  }

  Widget _buildBody(BuildContext context, FlightSearchState state) {
    if (state is FlightSearchLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (state is FlightSearchLoaded) {
      return _buildResultsList(context, state.flights);
    }

    if (state is FlightSearchError) {
      return _buildErrorState(context, state.message);
    }

    if (state is FlightSearchFormState) {
      return _buildSearchForm(context, state);
    }

    return const Center(child: Text('Loading...'));
  }

  Widget _buildSearchForm(BuildContext context, FlightSearchFormState state) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildDepartureField(context, state),
          const SizedBox(height: 16),
          _buildDestinationField(context, state),
          const SizedBox(height: 16),
          _buildDatePicker(context, state),
          const SizedBox(height: 16),
          _buildPassengerCounter(context, state),
          const SizedBox(height: 16),
          _buildTravelClassSelector(context, state),
          const SizedBox(height: 24),
          _buildSearchButton(context, state),
        ],
      ),
    );
  }

  Widget _buildDepartureField(BuildContext context, FlightSearchFormState state) {
    return TextField(
      decoration: InputDecoration(
        labelText: 'Departure Location',
        hintText: 'Enter city or airport code',
        prefixIcon: const Icon(Icons.location_on),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      ),
      onChanged: (value) {
        context.read<FlightSearchBloc>().add(UpdateDepartureLocation(value));
      },
    );
  }

  Widget _buildDestinationField(BuildContext context, FlightSearchFormState state) {
    return TextField(
      decoration: InputDecoration(
        labelText: 'Destination',
        hintText: 'Enter city or airport code',
        prefixIcon: const Icon(Icons.flight_land),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      ),
      onChanged: (value) {
        context.read<FlightSearchBloc>().add(UpdateDestination(value));
      },
    );
  }

  Widget _buildDatePicker(BuildContext context, FlightSearchFormState state) {
    return InkWell(
      onTap: () async {
        final date = await showDatePicker(
          context: context,
          initialDate: state.departureDate ?? DateTime.now(),
          firstDate: DateTime.now(),
          lastDate: DateTime.now().add(const Duration(days: 365)),
        );
        if (date != null) {
          context.read<FlightSearchBloc>().add(UpdateDepartureDate(date!));
        }
      },
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: 'Departure Date',
          prefixIcon: const Icon(Icons.calendar_today),
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
        ),
        child: Text(
          state.departureDate != null
              ? '${state.departureDate!.day}/${state.departureDate!.month}/${state.departureDate!.year}'
              : 'Select date',
          style: Theme.of(context).textTheme.bodyLarge,
        ),
      ),
    );
  }

  Widget _buildPassengerCounter(BuildContext context, FlightSearchFormState state) {
    return Row(
      children: [
        const Text('Passengers: ', style: TextStyle(fontSize: 16)),
        const SizedBox(width: 8),
        IconButton(
          icon: const Icon(Icons.remove),
          onPressed: state.passengerCount > 1
              ? () {
                  context.read<FlightSearchBloc>().add(UpdatePassengerCount(state.passengerCount - 1));
                }
              : null,
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text('${state.passengerCount}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        ),
        IconButton(
          icon: const Icon(Icons.add),
          onPressed: state.passengerCount < 10
              ? () {
                  context.read<FlightSearchBloc>().add(UpdatePassengerCount(state.passengerCount + 1));
                }
              : null,
        ),
      ],
    );
  }

  Widget _buildTravelClassSelector(BuildContext context, FlightSearchFormState state) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Travel Class:', style: TextStyle(fontSize: 16)),
        const SizedBox(height: 8),
        SegmentedButton<TravelClass>(
          segments: const [
            ButtonSegment(value: TravelClass.economy, label: Text('Economy'), icon: Icon(Icons.chair)),
            ButtonSegment(
              value: TravelClass.business,
              label: Text('Business'),
              icon: Icon(Icons.airline_seat_recline_normal),
            ),
            ButtonSegment(
              value: TravelClass.firstClass,
              label: Text('First Class'),
              icon: Icon(Icons.airline_seat_flat),
            ),
          ],
          selected: {state.travelClass},
          onSelectionChanged: (Set<TravelClass> value) {
            if (value.isNotEmpty) {
              context.read<FlightSearchBloc>().add(UpdateTravelClass(value.first));
            }
          },
        ),
      ],
    );
  }

  Widget _buildSearchButton(BuildContext context, FlightSearchFormState state) {
    return ElevatedButton(
      onPressed: state.isValid
          ? () {
              context.read<FlightSearchBloc>().add(const SearchFlights());
            }
          : null,
      style: ElevatedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
      child: const Text('Search Flights', style: TextStyle(fontSize: 16)),
    );
  }

  Widget _buildResultsList(BuildContext context, List<dynamic> flights) {
    if (flights.isEmpty) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.flight, size: 64, color: Colors.grey),
            SizedBox(height: 16),
            Text('No flights found', style: TextStyle(fontSize: 18, color: Colors.grey)),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: flights.length,
      itemBuilder: (context, index) {
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Flight ${index + 1}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                const SizedBox(height: 8),
                const Row(
                  children: [
                    Icon(Icons.flight_takeoff, color: Colors.blue),
                    SizedBox(width: 8),
                    Text('Sample Flight'),
                    Spacer(),
                    Text('\$XXX.XX'),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildErrorState(BuildContext context, String message) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.error_outline, size: 64, color: Colors.red),
          const SizedBox(height: 16),
          Text(message, style: const TextStyle(fontSize: 16), textAlign: TextAlign.center),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: () {
              context.read<FlightSearchBloc>().add(const ResetSearch());
            },
            child: const Text('Try Again'),
          ),
        ],
      ),
    );
  }
}
