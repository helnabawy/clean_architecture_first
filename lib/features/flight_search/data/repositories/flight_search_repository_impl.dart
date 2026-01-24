import 'package:dartz/dartz.dart';
import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/network/failure.dart';

import '../../domain/entities/flight_result.dart';
import '../../domain/entities/flight_search_params.dart';
import '../../domain/repositories/flight_search_repository.dart';
import '../datasources/flight_search_remote_data_source.dart';
import '../models/flight_search_params_model.dart';

/// Flight search repository implementation
///
/// Implements the flight search repository interface using the remote data source
class FlightSearchRepositoryImpl implements FlightSearchRepository {
  final FlightSearchRemoteDataSource _remoteDataSource;

  FlightSearchRepositoryImpl(this._remoteDataSource);

  @override
  Future<Result<List<FlightResult>>> searchFlights(FlightSearchParams params) async {
    try {
      final model = FlightSearchParamsModel.fromEntity(params);
      final result = await _remoteDataSource.searchFlights(model);

      return result.fold((failure) => Left(failure), (models) {
        final entities = models.map((m) => m.toEntity()).toList();
        return Right(entities);
      });
    } catch (e) {
      return Left(const ServerFailure('Failed to search flights', null));
    }
  }
}
