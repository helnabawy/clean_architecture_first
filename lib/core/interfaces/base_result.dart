class Result<T> {
  final T? data;
  final Exception? error;

  Result({this.data, this.error});

  factory Result.success(T data) {
    return Result(data: data);
  }

  factory Result.failure(Exception error) {
    return Result(error: error);
  }

  bool get isSuccess => error == null;
}
