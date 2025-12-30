import 'package:clean_architecture_first/core/interfaces/base_repository.dart';

import '../entities/weather.dart';

abstract class WeatherRepository extends GetWithParamsRepository<Weather> {}
