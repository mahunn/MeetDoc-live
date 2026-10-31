class EmergencyContact {
  final String name;
  final String relationship;
  final String phone;

  EmergencyContact({
    required this.name,
    required this.relationship,
    required this.phone,
  });
}

class PatientProfile {
  final String id;
  String name;
  String nameBn;
  String email;
  String phone;
  int age;
  String gender;
  String bloodGroup;
  String address;
  String preferredLanguage;
  EmergencyContact emergencyContact;
  List<String> allergies;
  List<String> chronicConditions;
  String status; // 'active' | 'suspended'
  final String joinedDate;

  PatientProfile({
    required this.id,
    required this.name,
    required this.nameBn,
    required this.email,
    required this.phone,
    required this.age,
    required this.gender,
    required this.bloodGroup,
    required this.address,
    this.preferredLanguage = 'en',
    required this.emergencyContact,
    required this.allergies,
    required this.chronicConditions,
    this.status = 'active',
    required this.joinedDate,
  });
}

