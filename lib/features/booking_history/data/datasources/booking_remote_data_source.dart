import 'package:dartz/dartz.dart';
import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';

import '../models/booking_model.dart';
import '../models/booking_retrieval_params_model.dart';

/// Booking remote data source interface
///
/// Defines the contract for remote booking operations
abstract class BookingRemoteDataSource {
  /// Retrieves booking history from the remote API
  ///
  /// [params] - The booking retrieval parameters
  ///
  /// Returns a [Result] containing a list of booking models
  Future<Result<List<BookingModel>>> getBookingHistory(BookingRetrievalParamsModel params);
}

/// Booking remote data source implementation
///
/// Handles API communication for booking operations
class BookingRemoteDataSourceImpl implements BookingRemoteDataSource {
  final BaseNetworkClient _networkClient;

  BookingRemoteDataSourceImpl(this._networkClient);

  @override
  Future<Result<List<BookingModel>>> getBookingHistory(BookingRetrievalParamsModel params) async {
    final responseResult = await _networkClient.post('/bookings/history', data: params.toJson());

    return responseResult.fold((failure) => Left(failure), (response) {
      final List<dynamic> bookingsJson = response.data['bookings'] as List<dynamic>;
      final bookings = bookingsJson.map((json) => BookingModel.fromJson(json as Map<String, dynamic>)).toList();
      return Right(bookings);
    });
  }
}
