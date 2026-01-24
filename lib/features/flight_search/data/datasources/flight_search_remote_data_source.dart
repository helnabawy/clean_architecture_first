import 'package:dartz/dartz.dart';
import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/network/base_network_client.dart';

import '../models/flight_result_model.dart';
import '../models/flight_search_params_model.dart';

/// Flight search remote data source interface
///
/// Defines the contract for remote flight search operations
abstract class FlightSearchRemoteDataSource {
  /// Searches for flights from the remote API
  ///
  /// [params] - The flight search parameters
  ///
  /// Returns a [Result] containing a list of flight result models
  Future<Result<List<FlightResultModel>>> searchFlights(FlightSearchParamsModel params);
}

/// Flight search remote data source implementation
///
/// Handles API communication for flight search operations
class FlightSearchRemoteDataSourceImpl implements FlightSearchRemoteDataSource {
  final BaseNetworkClient _networkClient;

  FlightSearchRemoteDataSourceImpl(this._networkClient);

  @override
  Future<Result<List<FlightResultModel>>> searchFlights(FlightSearchParamsModel params) async {
    final responseResult = await _networkClient.post('/flights/search', data: params.toJson());

    return responseResult.fold((failure) => Left(failure), (response) {
      final List<dynamic> flightsJson = response.data['flights'] as List<dynamic>;
      final flights = flightsJson.map((json) => FlightResultModel.fromJson(json as Map<String, dynamic>)).toList();
      return Right(flights);
    });
  }
}
