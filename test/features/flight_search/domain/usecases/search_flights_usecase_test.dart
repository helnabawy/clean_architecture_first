import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wt_mobile/core/network/failure.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_result.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/flight_search_params.dart';
import 'package:wt_mobile/features/flight_search/domain/entities/travel_class.dart';
import 'package:wt_mobile/features/flight_search/domain/repositories/flight_search_repository.dart';
import 'package:wt_mobile/features/flight_search/domain/usecases/search_flights_usecase.dart';

class MockFlightSearchRepository extends Mock implements FlightSearchRepository {}

void main() {
  late SearchFlightsUseCase useCase;
  late MockFlightSearchRepository mockRepository;

  setUp(() {
    mockRepository = MockFlightSearchRepository();
    useCase = SearchFlightsUseCase(mockRepository);
  });

  group('SearchFlightsUseCase', () {
    final tDepartureDate = DateTime(2024, 6, 15);
    final tDepartureTime = DateTime(2024, 6, 15, 10, 0);
    final tArrivalTime = DateTime(2024, 6, 15, 14, 30);

    final tSearchParams = FlightSearchParams(
      departureLocation: 'Cairo',
      destination: 'London',
      departureDate: tDepartureDate,
      passengerCount: 2,
      travelClass: TravelClass.economy,
    );

    final tFlightResult1 = FlightResult(
      flightNumber: 'BA123',
      airline: 'British Airways',
      departureLocation: 'Cairo',
      destination: 'London',
      departureTime: tDepartureTime,
      arrivalTime: tArrivalTime,
      price: 500.0,
      travelClass: TravelClass.economy,
      availableSeats: 100,
    );

    final tFlightResult2 = FlightResult(
      flightNumber: 'MS456',
      airline: 'EgyptAir',
      departureLocation: 'Cairo',
      destination: 'London',
      departureTime: tDepartureTime,
      arrivalTime: tArrivalTime,
      price: 450.0,
      travelClass: TravelClass.economy,
      availableSeats: 80,
    );

    final tFlightResults = [tFlightResult1, tFlightResult2];

    test('should return list of flights from repository when search is successful', () async {
      // arrange
      when(() => mockRepository.searchFlights(tSearchParams)).thenAnswer((_) async => Right(tFlightResults));

      // act
      final result = await useCase(tSearchParams);

      // assert
      expect(result, Right(tFlightResults));
      verify(() => mockRepository.searchFlights(tSearchParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return empty list when no flights are found', () async {
      // arrange
      when(() => mockRepository.searchFlights(tSearchParams)).thenAnswer((_) async => const Right(<FlightResult>[]));

      // act
      final result = await useCase(tSearchParams);

      // assert
      expect(result, isA<Right<Failure, List<FlightResult>>>());
      result.fold((failure) => fail('Should return Right with empty list'), (flights) => expect(flights, isEmpty));
      verify(() => mockRepository.searchFlights(tSearchParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return ServerFailure when repository fails', () async {
      // arrange
      const tFailure = ServerFailure('Failed to search flights', 500);
      when(() => mockRepository.searchFlights(tSearchParams)).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await useCase(tSearchParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRepository.searchFlights(tSearchParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should return NetworkFailure when network error occurs', () async {
      // arrange
      const tFailure = NetworkFailure('No internet connection');
      when(() => mockRepository.searchFlights(tSearchParams)).thenAnswer((_) async => const Left(tFailure));

      // act
      final result = await useCase(tSearchParams);

      // assert
      expect(result, const Left(tFailure));
      verify(() => mockRepository.searchFlights(tSearchParams)).called(1);
      verifyNoMoreInteractions(mockRepository);
    });

    test('should call repository with correct parameters', () async {
      // arrange
      when(() => mockRepository.searchFlights(any())).thenAnswer((_) async => Right(tFlightResults));

      // act
      await useCase(tSearchParams);

      // assert
      verify(() => mockRepository.searchFlights(tSearchParams)).called(1);
    });

    test('should handle different travel classes correctly', () async {
      // arrange
      final businessParams = FlightSearchParams(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        passengerCount: 1,
        travelClass: TravelClass.business,
      );

      final businessFlight = FlightResult(
        flightNumber: 'BA123',
        airline: 'British Airways',
        departureLocation: 'Cairo',
        destination: 'London',
        departureTime: tDepartureTime,
        arrivalTime: tArrivalTime,
        price: 1200.0,
        travelClass: TravelClass.business,
        availableSeats: 50,
      );

      when(() => mockRepository.searchFlights(businessParams)).thenAnswer((_) async => Right([businessFlight]));

      // act
      final result = await useCase(businessParams);

      // assert
      result.fold((failure) => fail('Should return Right with flights'), (flights) {
        expect(flights.length, 1);
        expect(flights.first.travelClass, TravelClass.business);
      });
      verify(() => mockRepository.searchFlights(businessParams)).called(1);
    });

    test('should handle multiple passengers correctly', () async {
      // arrange
      final multiPassengerParams = FlightSearchParams(
        departureLocation: 'Cairo',
        destination: 'London',
        departureDate: tDepartureDate,
        passengerCount: 5,
        travelClass: TravelClass.economy,
      );

      when(() => mockRepository.searchFlights(multiPassengerParams)).thenAnswer((_) async => Right(tFlightResults));

      // act
      final result = await useCase(multiPassengerParams);

      // assert
      expect(result, Right(tFlightResults));
      verify(() => mockRepository.searchFlights(multiPassengerParams)).called(1);
    });
  });
}
