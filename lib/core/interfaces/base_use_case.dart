import 'package:clean_architecture_first/core/interfaces/base_result.dart';

abstract class BaseUseCase<Type, Params> {
  Future<Result<Type>> call(Params params);
}
