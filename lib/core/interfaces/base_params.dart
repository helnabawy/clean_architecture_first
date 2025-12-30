abstract class BaseParams {
  final Map<String, dynamic> data;
  BaseParams(this.data);
}

class NoParams extends BaseParams {
  NoParams() : super({});
}

class AppParams extends BaseParams {
  AppParams(super.data);
}
