import 'package:flutter_bloc/flutter_bloc.dart';

import '../../domain/entities/booking_retrieval_params.dart';
import '../../domain/usecases/get_booking_history_usecase.dart';
import 'booking_history_event.dart';
import 'booking_history_state.dart';

/// Booking history BLoC
///
/// Manages state and business logic for booking history functionality
class BookingHistoryBloc extends Bloc<BookingHistoryEvent, BookingHistoryState> {
  final GetBookingHistoryUseCase _getBookingHistory;

  BookingHistoryBloc(this._getBookingHistory) : super(const BookingHistoryFormState()) {
    on<UpdateBookingReference>(_onUpdateBookingReference);
    on<UpdateEmailOrPhone>(_onUpdateEmailOrPhone);
    on<RetrieveBookings>(_onRetrieveBookings);
    on<ResetForm>(_onResetForm);
  }

  void _onUpdateBookingReference(UpdateBookingReference event, Emitter<BookingHistoryState> emit) {
    if (state is BookingHistoryFormState) {
      final currentState = state as BookingHistoryFormState;
      emit(currentState.copyWith(bookingReference: event.reference));
    }
  }

  void _onUpdateEmailOrPhone(UpdateEmailOrPhone event, Emitter<BookingHistoryState> emit) {
    if (state is BookingHistoryFormState) {
      final currentState = state as BookingHistoryFormState;
      emit(currentState.copyWith(emailOrPhone: event.emailOrPhone));
    }
  }

  Future<void> _onRetrieveBookings(RetrieveBookings event, Emitter<BookingHistoryState> emit) async {
    if (state is! BookingHistoryFormState) {
      return;
    }

    final formState = state as BookingHistoryFormState;

    if (!formState.isValid) {
      emit(const BookingHistoryError('Please fill in all required fields'));
      emit(formState);
      return;
    }

    emit(const BookingHistoryLoading());

    try {
      final params = BookingRetrievalParams(
        bookingReference: formState.bookingReference,
        emailOrPhone: formState.emailOrPhone,
      );

      final result = await _getBookingHistory(params);

      result.fold(
        (failure) {
          emit(BookingHistoryError(failure.message));
          emit(formState);
        },
        (bookings) {
          emit(BookingHistoryLoaded(bookings));
        },
      );
    } catch (e) {
      emit(BookingHistoryError('An unexpected error occurred: $e'));
      emit(formState);
    }
  }

  void _onResetForm(ResetForm event, Emitter<BookingHistoryState> emit) {
    emit(const BookingHistoryFormState());
  }
}
