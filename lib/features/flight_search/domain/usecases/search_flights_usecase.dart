import 'package:wt_mobile/core/interfaces/base_result.dart';
import 'package:wt_mobile/core/interfaces/base_use_case.dart';

import '../entities/flight_result.dart';
import '../entities/flight_search_params.dart';
import '../repositories/flight_search_repository.dart';

/// Use case for searching flights
///
/// Encapsulates the business logic for searching flights
class SearchFlightsUseCase extends BaseUseCase<List<FlightResult>, FlightSearchParams> {
  final FlightSearchRepository repository;

  SearchFlightsUseCase(this.repository);

  /// Executes the flight search use case
  ///
  /// [params] - The flight search parameters
  ///
  /// Returns a [Result] containing a list of flight results or an error
  @override
  Future<Result<List<FlightResult>>> call(FlightSearchParams params) async {
    return await repository.searchFlights(params);
  }
}
