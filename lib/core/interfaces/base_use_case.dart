import 'package:wt_mobile/core/interfaces/base_result.dart';

abstract class BaseUseCase<T, Params> {
  Future<Result<T>> call(Params params);
}
