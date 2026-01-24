import 'package:dartz/dartz.dart';
import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/network/failure.dart';

import '../../domain/entities/booking.dart';
import '../../domain/entities/booking_retrieval_params.dart';
import '../../domain/repositories/booking_repository.dart';
import '../datasources/booking_remote_data_source.dart';
import '../models/booking_retrieval_params_model.dart';

/// Booking repository implementation
///
/// Implements the booking repository interface using remote data source
class BookingRepositoryImpl implements BookingRepository {
  final BookingRemoteDataSource _remoteDataSource;

  BookingRepositoryImpl(this._remoteDataSource);

  @override
  Future<Result<List<Booking>>> getBookingHistory(BookingRetrievalParams params) async {
    try {
      final model = BookingRetrievalParamsModel.fromEntity(params);
      final result = await _remoteDataSource.getBookingHistory(model);

      return result.fold((failure) => Left(failure), (models) {
        final entities = models.map((m) => m.toEntity()).toList();
        return Right(entities);
      });
    } catch (e) {
      return Left(const ServerFailure('Failed to get booking history', null));
    }
  }
}
