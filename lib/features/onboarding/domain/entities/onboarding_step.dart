/// Represents a single onboarding step with its content
class OnboardingStep {
  /// The title of the onboarding step
  final String title;

  /// The description/subtitle of the onboarding step
  final String description;

  /// The asset path for the image to display
  final String imagePath;

  /// Optional subtitle for additional context
  final String? subtitle;

  const OnboardingStep({required this.title, required this.description, required this.imagePath, this.subtitle});

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is OnboardingStep &&
        other.title == title &&
        other.description == description &&
        other.imagePath == imagePath &&
        other.subtitle == subtitle;
  }

  @override
  int get hashCode {
    return title.hashCode ^ description.hashCode ^ imagePath.hashCode ^ subtitle.hashCode;
  }

  @override
  String toString() {
    return 'OnboardingStep(title: $title, description: $description, imagePath: $imagePath, subtitle: $subtitle)';
  }
}
