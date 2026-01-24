import 'package:equatable/equatable.dart';

import '../../domain/entities/booking.dart';

/// Booking history BLoC states
///
/// Defines all possible states for BookingHistoryBloc
abstract class BookingHistoryState extends Equatable {
  const BookingHistoryState();

  @override
  List<Object?> get props => [];
}

/// Initial state
class BookingHistoryInitial extends BookingHistoryState {
  const BookingHistoryInitial();
}

/// Loading state
class BookingHistoryLoading extends BookingHistoryState {
  const BookingHistoryLoading();
}

/// Loaded state with bookings
class BookingHistoryLoaded extends BookingHistoryState {
  final List<Booking> bookings;

  const BookingHistoryLoaded(this.bookings);

  @override
  List<Object?> get props => [bookings];
}

/// Error state
class BookingHistoryError extends BookingHistoryState {
  final String message;

  const BookingHistoryError(this.message);

  @override
  List<Object?> get props => [message];
}

/// Form state for managing retrieval form inputs
class BookingHistoryFormState extends BookingHistoryState {
  final String bookingReference;
  final String emailOrPhone;

  const BookingHistoryFormState({this.bookingReference = '', this.emailOrPhone = ''});

  /// Creates a copy with the given fields replaced
  BookingHistoryFormState copyWith({String? bookingReference, String? emailOrPhone}) {
    return BookingHistoryFormState(
      bookingReference: bookingReference ?? this.bookingReference,
      emailOrPhone: emailOrPhone ?? this.emailOrPhone,
    );
  }

  /// Checks if the form is valid
  bool get isValid {
    return bookingReference.isNotEmpty && emailOrPhone.isNotEmpty;
  }

  @override
  List<Object?> get props => [bookingReference, emailOrPhone];
}
