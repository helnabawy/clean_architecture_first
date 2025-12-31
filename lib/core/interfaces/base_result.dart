import 'package:clean_architecture_first/core/network/failure.dart';
import 'package:dartz/dartz.dart';

typedef Result<T> = Either<Failure, T>;
