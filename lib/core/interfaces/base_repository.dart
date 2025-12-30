import 'package:clean_architecture_first/core/interfaces/base_params.dart';
import 'package:clean_architecture_first/core/interfaces/base_result.dart';

abstract class BaseRepository {}

abstract class GetRepository<T> {
  Future<Result<T>> get();
}

abstract class GetWithParamsRepository<T> {
  Future<Result<T>> get(BaseParams params);
}

abstract class PostRepository<T> {
  Future<Result<void>> post(T item);
}

abstract class UpdateRepository<T> {
  Future<Result<void>> update(T item);
}

abstract class DeleteRepository<T> {
  Future<Result<void>> delete(T item);
}

abstract class ListRepository<T> {
  Future<Result<List<T>>> list();
}
