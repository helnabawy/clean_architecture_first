import 'package:clean_architecture_first/core/interfaces/base_result.dart';
import 'package:dio/dio.dart';

abstract class BaseNetworkClient {
  Future<Result<Response>> get(String url, {Map<String, dynamic>? queryParameters, Options? options});
  Future<Result<Response>> post(String url, {dynamic data, Map<String, dynamic>? queryParameters, Options? options});
  // Add other HTTP methods as needed (put, delete, etc.)
}
