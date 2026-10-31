import 'package:flutter/material.dart';
import '../../../state/app_state.dart';
import '../../../core/theme/app_theme.dart';

class ChatMessageItem {
  final String id;
  final bool isAi;
  final String text;
  final String time;
  final bool isEmergency;
  final String? recommendedSpecialty;

  ChatMessageItem({
    required this.id,
    required this.isAi,
    required this.text,
    required this.time,
    this.isEmergency = false,
    this.recommendedSpecialty,
  });
}

class AiAssistantTab extends StatefulWidget {
  final AppState state;
  final Function(int) onTabChange;

  const AiAssistantTab({
    super.key,
    required this.state,
    required this.onTabChange,
  });

  @override
  State<AiAssistantTab> createState() => _AiAssistantTabState();
}

class _AiAssistantTabState extends State<AiAssistantTab> {
  final _inputController = TextEditingController();
  final _scrollController = ScrollController();
  final List<ChatMessageItem> _messages = [];
  final List<String> _extractedSymptoms = [];
  String? _recommendedSpecialty;
  String? _emergencyWarning;
  bool _isTyping = false;

  final List<Map<String, dynamic>> _suggestedPrompts = [
    {
      'label': 'Fever & sore throat (3 days)',
      'symptoms': ['Fever', 'Sore Throat', 'Body Ache'],
      'reply': 'A persistent fever over 3 days with pharyngeal discomfort commonly points to an upper respiratory or tonsillar infection. Have you noticed difficulty swallowing or chills?',
      'specialty': 'Family Medicine & Primary Care',
      'isEmergency': false,
    },
    {
      'label': 'Sudden chest pressure & sweating',
      'symptoms': ['Chest Pressure', 'Diaphoresis', 'Radiating Pain'],
      'reply': 'RED-FLAG SYMPTOM DETECTED: Sudden retrosternal chest tightness, pain radiating to the jaw/arm, or sweating can indicate acute coronary syndrome.',
      'specialty': 'Cardiology & Heart Health',
      'isEmergency': true,
    },
    {
      'label': 'Severe migraine & light sensitivity',
      'symptoms': ['Throbbing Headache', 'Photophobia'],
      'reply': 'Unilateral throbbing head pain sensitive to bright lights or sound aligns with migraine with aura. Do you experience visual blind spots or dizziness?',
      'specialty': 'Neurology',
      'isEmergency': false,
    },
    {
      'label': 'Child with barking cough & fever',
      'symptoms': ['Barking Cough', 'Pediatric Fever', 'Stridor'],
      'reply': 'Barking seal-like cough in pediatric patients is frequently associated with croup or viral laryngotracheobronchitis. Is there any noticeable chest indrawing?',
      'specialty': 'Pediatrics (Child Health)',
      'isEmergency': false,
    },
  ];

  @override
  void initState() {
    super.initState();
    final lang = widget.state.language;
    _messages.add(
      ChatMessageItem(
        id: 'msg-init',
        isAi: true,
        text: lang == 'bn'
            ? 'আসসালামু আলাইকুম! আমি কিউরাএআই (CuraAI), আপনার প্রাথমিক স্বাস্থ্য সহায়তাকারী। আপনার শারীরিক কোনো লক্ষণ বা উপসর্গ থাকলে জানান। আমি আপনাকে উপযুক্ত বিশেষজ্ঞ চিকিৎসক বেছে নিতে সহায়তা করব।'
            : 'Hello! I am CuraAI, your preliminary clinical triage assistant. Please describe your symptoms or discomfort, and I will recommend matching medical specialists.',
        time: '10:00 AM',
      ),
    );
  }

  @override
  void dispose() {
    _inputController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  void _handleSelectPrompt(Map<String, dynamic> prompt) {
    final lang = widget.state.language;
    final userMsg = ChatMessageItem(
      id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
      isAi: false,
      text: prompt['label'] as String,
      time: 'Just now',
    );

    setState(() {
      _messages.add(userMsg);
      for (final s in prompt['symptoms'] as List<String>) {
        if (!_extractedSymptoms.contains(s)) _extractedSymptoms.add(s);
      }
      _isTyping = true;
    });
    _scrollToBottom();

    Future.delayed(const Duration(milliseconds: 700), () {
      if (!mounted) return;
      final isEmergency = prompt['isEmergency'] as bool;
      final specialty = prompt['specialty'] as String;

      setState(() {
        _isTyping = false;
        _recommendedSpecialty = specialty;
        if (isEmergency) {
          _emergencyWarning = lang == 'bn'
              ? 'জরুরি সতর্কবার্তা: বুকে তীব্র চাপ বা শ্বাসকষ্টের ক্ষেত্রে অবিলম্বে ৯৯৯ নম্বরে কল করুন অথবা নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।'
              : 'CRITICAL WARNING: Acute chest tightness or stroke symptoms require immediate emergency care. Call 999 (National Emergency) or visit the nearest ER immediately.';
        } else {
          _emergencyWarning = null;
        }

        _messages.add(
          ChatMessageItem(
            id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
            isAi: true,
            text: prompt['reply'] as String,
            time: 'Just now',
            isEmergency: isEmergency,
            recommendedSpecialty: specialty,
          ),
        );
      });
      _scrollToBottom();
    });
  }

  void _handleSend() {
    final text = _inputController.text.trim();
    if (text.isEmpty) return;

    _inputController.clear();
    final userMsg = ChatMessageItem(
      id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
      isAi: false,
      text: text,
      time: 'Just now',
    );

    setState(() {
      _messages.add(userMsg);
      _isTyping = true;
    });
    _scrollToBottom();

    Future.delayed(const Duration(milliseconds: 800), () {
      if (!mounted) return;
      final lower = text.toLowerCase();
      String reply;
      String spec = 'Family Medicine & Primary Care';
      bool emergency = false;

      if (lower.contains('chest') || lower.contains('heart') || lower.contains('breath')) {
        reply = 'Chest pain, palpitations, or respiratory distress should be evaluated with urgency. If pain is crushing, seek emergency care immediately.';
        spec = 'Cardiology & Heart Health';
        emergency = true;
        _emergencyWarning = 'CRITICAL WARNING: Immediate hospital emergency care recommended.';
      } else if (lower.contains('skin') || lower.contains('rash') || lower.contains('itch')) {
        reply = 'Based on skin irritation and itching, dermatological evaluation is appropriate. Avoid scratching or applying harsh topical agents.';
        spec = 'Dermatology & Skin Care';
      } else {
        reply = 'Thank you for sharing your symptoms. For an accurate medical evaluation and treatment plan, a virtual consultation with a certified doctor is advised.';
      }

      setState(() {
        _isTyping = false;
        _recommendedSpecialty = spec;
        if (!_extractedSymptoms.contains(text.length > 25 ? '${text.substring(0, 25)}...' : text)) {
          _extractedSymptoms.add(text.length > 25 ? '${text.substring(0, 25)}...' : text);
        }
        _messages.add(
          ChatMessageItem(
            id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
            isAi: true,
            text: reply,
            time: 'Just now',
            isEmergency: emergency,
            recommendedSpecialty: spec,
          ),
        );
      });
      _scrollToBottom();
    });
  }

  @override
  Widget build(BuildContext context) {
    final lang = widget.state.language;

    return Column(
      children: [
        // Medical Disclaimer Banner
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          color: const Color(0xFFFEF3C7),
          child: Row(
            children: [
              const Icon(Icons.shield_outlined, size: 16, color: Color(0xFFB45309)),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  lang == 'bn'
                      ? 'চিকিৎসা পরামর্শ বিজ্ঞপ্তি: কিউরাএআই প্রাথমিক ট্রায়াজ সহায়ক। জরুরি ক্ষেত্রে সরাসরি হাসপাতালে যোগাযোগ করুন।'
                      : 'Medical Disclaimer: CuraAI provides preliminary educational triage, not a definitive medical diagnosis.',
                  style: const TextStyle(fontSize: 10, color: Color(0xFF92400E), fontWeight: FontWeight.w600),
                ),
              ),
            ],
          ),
        ),

        // Emergency Alert Banner
        if (_emergencyWarning != null)
          Container(
            padding: const EdgeInsets.all(12),
            color: const Color(0xFFFEE2E2),
            child: Row(
              children: [
                const Icon(Icons.warning_amber_rounded, color: Colors.red, size: 24),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    _emergencyWarning!,
                    style: const TextStyle(color: Colors.red, fontSize: 11, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
          ),

        // Recommendation / Triage Summary Card
        if (_recommendedSpecialty != null)
          Container(
            margin: const EdgeInsets.all(12),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.primary.withValues(alpha: 0.3)),
            ),
            child: Row(
              children: [
                const Icon(Icons.recommend_rounded, color: AppColors.primary, size: 22),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        lang == 'bn' ? 'সুপারিশকৃত বিভাগ:' : 'Recommended Specialty:',
                        style: const TextStyle(fontSize: 11, color: AppColors.lightTextMuted),
                      ),
                      Text(
                        _recommendedSpecialty!,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.primary),
                      ),
                    ],
                  ),
                ),
                FilledButton.tonal(
                  style: FilledButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6)),
                  onPressed: () => widget.onTabChange(1),
                  child: Text(lang == 'bn' ? 'ডাক্তার খুঁজুন' : 'Find Doctors', style: const TextStyle(fontSize: 11)),
                ),
              ],
            ),
          ),

        // Chat Message List
        Expanded(
          child: ListView.builder(
            controller: _scrollController,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            itemCount: _messages.length,
            itemBuilder: (context, idx) {
              final msg = _messages[idx];
              return _buildMessageBubble(msg);
            },
          ),
        ),

        if (_isTyping)
          Padding(
            padding: const EdgeInsets.only(left: 20, bottom: 8),
            child: Row(
              children: const [
                SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2)),
                SizedBox(width: 8),
                Text('CuraAI is reviewing symptoms...', style: TextStyle(fontSize: 11, color: AppColors.lightTextMuted)),
              ],
            ),
          ),

        // Quick Suggestion Chips
        SizedBox(
          height: 38,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            itemCount: _suggestedPrompts.length,
            separatorBuilder: (_, _) => const SizedBox(width: 6),
            itemBuilder: (context, idx) {
              final p = _suggestedPrompts[idx];
              return ActionChip(
                avatar: const Icon(Icons.auto_awesome, size: 14, color: AppColors.primary),
                label: Text(p['label'] as String, style: const TextStyle(fontSize: 11)),
                onPressed: () => _handleSelectPrompt(p),
              );
            },
          ),
        ),
        const SizedBox(height: 6),

        // Input Box
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: Theme.of(context).cardTheme.color,
            border: const Border(top: BorderSide(color: AppColors.lightBorder)),
          ),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _inputController,
                  decoration: InputDecoration(
                    hintText: lang == 'bn' ? 'আপনার উপসর্গ বিস্তারিত লিখুন...' : 'Describe your symptoms...',
                    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(24)),
                  ),
                  onSubmitted: (_) => _handleSend(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                icon: const Icon(Icons.send_rounded, color: AppColors.primary),
                onPressed: _handleSend,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildMessageBubble(ChatMessageItem msg) {
    return Align(
      alignment: msg.isAi ? Alignment.centerLeft : Alignment.centerRight,
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.78),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: msg.isAi
              ? (msg.isEmergency ? const Color(0xFFFEE2E2) : Theme.of(context).cardTheme.color)
              : AppColors.primary,
          borderRadius: BorderRadius.only(
            topLeft: const Radius.circular(16),
            topRight: const Radius.circular(16),
            bottomLeft: Radius.circular(msg.isAi ? 4 : 16),
            bottomRight: Radius.circular(msg.isAi ? 16 : 4),
          ),
          border: msg.isAi ? Border.all(color: msg.isEmergency ? Colors.red : AppColors.lightBorder) : null,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.03),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (msg.isAi)
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.smart_toy_rounded, size: 14, color: AppColors.primary),
                  const SizedBox(width: 4),
                  Text(
                    'CuraAI',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                      color: msg.isEmergency ? Colors.red : AppColors.primary,
                    ),
                  ),
                ],
              ),
            const SizedBox(height: 4),
            Text(
              msg.text,
              style: TextStyle(
                fontSize: 13,
                color: msg.isAi
                    ? (msg.isEmergency ? const Color(0xFF991B1B) : AppColors.lightTextTitle)
                    : Colors.white,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
