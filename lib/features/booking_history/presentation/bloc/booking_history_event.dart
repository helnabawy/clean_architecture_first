import 'package:equatable/equatable.dart';

/// Booking history BLoC events
///
/// Defines all events that can be dispatched to BookingHistoryBloc
abstract class BookingHistoryEvent extends Equatable {
  const BookingHistoryEvent();

  @override
  List<Object?> get props => [];
}

/// Event to update booking reference
class UpdateBookingReference extends BookingHistoryEvent {
  final String reference;

  const UpdateBookingReference(this.reference);

  @override
  List<Object?> get props => [reference];
}

/// Event to update email or phone
class UpdateEmailOrPhone extends BookingHistoryEvent {
  final String emailOrPhone;

  const UpdateEmailOrPhone(this.emailOrPhone);

  @override
  List<Object?> get props => [emailOrPhone];
}

/// Event to retrieve booking history
class RetrieveBookings extends BookingHistoryEvent {
  const RetrieveBookings();
}

/// Event to reset the form
class ResetForm extends BookingHistoryEvent {
  const ResetForm();
}
