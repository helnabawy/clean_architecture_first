import 'dart:async';

import 'base_result.dart';

abstract class GetWithParamsRepository<T> {
  Future<Result<T>> get(String cityName);
}
