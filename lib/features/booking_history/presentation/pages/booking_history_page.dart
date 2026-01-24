import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../bloc/booking_history_bloc.dart';
import '../bloc/booking_history_event.dart';
import '../bloc/booking_history_state.dart';

/// Booking history page
///
/// Displays the booking retrieval form and booking list
class BookingHistoryPage extends StatelessWidget {
  const BookingHistoryPage({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<BookingHistoryBloc, BookingHistoryState>(
      builder: (context, state) {
        return Scaffold(
          appBar: AppBar(title: const Text('Booking History'), centerTitle: true),
          body: SafeArea(child: _buildBody(context, state)),
        );
      },
    );
  }

  Widget _buildBody(BuildContext context, BookingHistoryState state) {
    if (state is BookingHistoryLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (state is BookingHistoryLoaded) {
      return _buildBookingsList(context, state.bookings);
    }

    if (state is BookingHistoryError) {
      return _buildErrorState(context, state.message);
    }

    if (state is BookingHistoryFormState) {
      return _buildRetrievalForm(context, state);
    }

    return const Center(child: Text('Loading...'));
  }

  Widget _buildRetrievalForm(BuildContext context, BookingHistoryFormState state) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildBookingReferenceField(context, state),
          const SizedBox(height: 16),
          _buildEmailOrPhoneField(context, state),
          const SizedBox(height: 24),
          _buildRetrieveButton(context, state),
        ],
      ),
    );
  }

  Widget _buildBookingReferenceField(BuildContext context, BookingHistoryFormState state) {
    return TextField(
      decoration: InputDecoration(
        labelText: 'Booking Reference',
        hintText: 'Enter booking reference (e.g., ABC123)',
        prefixIcon: const Icon(Icons.confirmation_number),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      ),
      onChanged: (value) {
        context.read<BookingHistoryBloc>().add(UpdateBookingReference(value));
      },
    );
  }

  Widget _buildEmailOrPhoneField(BuildContext context, BookingHistoryFormState state) {
    return TextField(
      decoration: InputDecoration(
        labelText: 'Email or Phone',
        hintText: 'Enter email or phone number',
        prefixIcon: const Icon(Icons.contact_mail),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      ),
      keyboardType: TextInputType.emailAddress,
      onChanged: (value) {
        context.read<BookingHistoryBloc>().add(UpdateEmailOrPhone(value));
      },
    );
  }

  Widget _buildRetrieveButton(BuildContext context, BookingHistoryFormState state) {
    return ElevatedButton(
      onPressed: state.isValid
          ? () {
              context.read<BookingHistoryBloc>().add(const RetrieveBookings());
            }
          : null,
      style: ElevatedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
      child: const Text('Retrieve Bookings', style: TextStyle(fontSize: 16)),
    );
  }

  Widget _buildBookingsList(BuildContext context, List<dynamic> bookings) {
    if (bookings.isEmpty) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.bookmark_border, size: 64, color: Colors.grey),
            SizedBox(height: 16),
            Text('No bookings found', style: TextStyle(fontSize: 18, color: Colors.grey)),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: bookings.length,
      itemBuilder: (context, index) {
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Booking #${index + 1}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                const SizedBox(height: 8),
                const Row(
                  children: [
                    Icon(Icons.flight_takeoff, color: Colors.blue),
                    SizedBox(width: 8),
                    Text('Sample Booking'),
                    Spacer(),
                    Icon(Icons.check_circle, color: Colors.green),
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
              context.read<BookingHistoryBloc>().add(const ResetForm());
            },
            child: const Text('Try Again'),
          ),
        ],
      ),
    );
  }
}
