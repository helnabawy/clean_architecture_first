import 'package:clean_architecture_first/core/interfaces/base_result.dart';

abstract class BaseUseCase<T, Params> {
  Future<Result<T>> call(Params params);
}
