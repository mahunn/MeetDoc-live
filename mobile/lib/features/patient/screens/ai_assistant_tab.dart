import 'package:flutter/material.dart';
import '../../../state/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../services/ai_service.dart';

class ChatMessageItem {
  final String id;
  final bool isAi;
  final String text;
  final String time;
  final bool isEmergency;
  final String? recommendedSpecialty;
  final String? confidence;
  final String? citation;
  final String? status;

  ChatMessageItem({
    required this.id,
    required this.isAi,
    required this.text,
    required this.time,
    this.isEmergency = false,
    this.recommendedSpecialty,
    this.confidence,
    this.citation,
    this.status,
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
  final _aiService = AiService();

  late String _sessionId;
  final List<ChatMessageItem> _messages = [];
  final List<String> _extractedSymptoms = [];
  String? _recommendedSpecialty;
  String? _emergencyWarning;
  bool _isTyping = false;

  final List<Map<String, dynamic>> _suggestedPrompts = [
    {
      'label': 'Burning chest pain after meals and acid reflux',
      'symptoms': ['Chest Burning', 'Acid Reflux'],
    },
    {
      'label': 'Sudden crushing chest pressure, shortness of breath, sweating',
      'symptoms': ['Chest Pressure', 'Sweating', 'Dyspnea'],
    },
    {
      'label': 'Severe throbbing headache with light sensitivity and nausea',
      'symptoms': ['Throbbing Headache', 'Photophobia', 'Nausea'],
    },
    {
      'label': 'Persistent itchy dry skin rash on arm with red patches',
      'symptoms': ['Skin Erythema', 'Pruritus', 'Dry Patches'],
    },
    {
      'label': 'Child with barking seal-like cough and high fever',
      'symptoms': ['Barking Cough', 'Pediatric Fever'],
    },
  ];

  @override
  void initState() {
    super.initState();
    _sessionId = 'mobile-${DateTime.now().millisecondsSinceEpoch}';
    final lang = widget.state.language;
    _messages.add(
      ChatMessageItem(
        id: 'msg-init',
        isAi: true,
        text: lang == 'bn'
            ? 'আসসালামু আলাইকুম! আমি কিউরাএআই (CuraAI), আপনার প্রাথমিক স্বাস্থ্য সহায়তাকারী। আপনার শারীরিক কোনো লক্ষণ বা উপসর্গ থাকলে জানান। আমি আপনাকে উপযুক্ত বিশেষজ্ঞ চিকিৎসক বেছে নিতে সহায়তা করব।'
            : 'Hello! I am CuraAI, your clinical triage assistant powered by our medical RAG knowledge base. Please describe your symptoms or discomfort, and I will recommend matching medical specialists.',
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

  void _resetSession() {
    _aiService.resetSession(_sessionId);
    setState(() {
      _sessionId = 'mobile-${DateTime.now().millisecondsSinceEpoch}';
      _messages.clear();
      _extractedSymptoms.clear();
      _recommendedSpecialty = null;
      _emergencyWarning = null;
      _isTyping = false;

      final lang = widget.state.language;
      _messages.add(
        ChatMessageItem(
          id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
          isAi: true,
          text: lang == 'bn'
              ? 'নতুন সেশন শুরু হয়েছে। আপনার নতুন কোনো শারীরিক লক্ষণ থাকলে লিখুন।'
              : 'New clinical session started. Please describe your symptoms.',
          time: 'Just now',
        ),
      );
    });
  }

  Future<void> _sendToBackend(String text) async {
    final lang = widget.state.language;
    final isFirst = _messages.where((m) => !m.isAi).length <= 1;

    setState(() {
      _isTyping = true;
    });
    _scrollToBottom();

    try {
      final response = await _aiService.askQuestion(
        message: text,
        sessionId: _sessionId,
        isFirstMessage: isFirst,
      );

      if (!mounted) return;

      setState(() {
        _isTyping = false;
        _recommendedSpecialty = response.recommendedSpecialty;

        if (response.disease != null && !_extractedSymptoms.contains(response.disease!)) {
          _extractedSymptoms.add(response.disease!);
        }

        if (response.isEmergency) {
          _emergencyWarning = lang == 'bn'
              ? 'জরুরি সতর্কবার্তা: আপনার উল্লেখিত লক্ষণসমূহ জরুরি চিকিৎসার নির্দেশক হতে পারে। অবিলম্বে ৯৯৯ নম্বরে কল করুন অথবা নিকটস্থ জরুরি বিভাগে যোগাযোগ করুন।'
              : 'CRITICAL WARNING: The reported symptoms may indicate an emergency. Please call 999 or visit the nearest emergency department immediately.';
        }

        _messages.add(
          ChatMessageItem(
            id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
            isAi: true,
            text: response.reply.isNotEmpty ? response.reply : 'Clinical review complete.',
            time: 'Just now',
            isEmergency: response.isEmergency,
            recommendedSpecialty: response.recommendedSpecialty,
            confidence: response.confidence,
            citation: response.citation,
            status: response.status,
          ),
        );
      });
      _scrollToBottom();
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isTyping = false;
        _messages.add(
          ChatMessageItem(
            id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
            isAi: true,
            text: lang == 'bn'
                ? 'সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি। ব্যাকএন্ড (${_aiService.baseUrl}) চালু রয়েছে কিনা যাচাই করুন।'
                : 'Unable to connect to Cura AI backend at ${_aiService.baseUrl}. Please check that the Python server is running.',
            time: 'Just now',
            isEmergency: false,
          ),
        );
      });
      _scrollToBottom();
    }
  }

  void _handleSelectPrompt(Map<String, dynamic> prompt) {
    if (_isTyping) return;

    final label = prompt['label'] as String;
    final userMsg = ChatMessageItem(
      id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
      isAi: false,
      text: label,
      time: 'Just now',
    );

    setState(() {
      _messages.add(userMsg);
      if (prompt.containsKey('symptoms')) {
        for (final s in prompt['symptoms'] as List<String>) {
          if (!_extractedSymptoms.contains(s)) _extractedSymptoms.add(s);
        }
      }
    });

    _sendToBackend(label);
  }

  void _handleSend() {
    if (_isTyping) return;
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
      final snippet = text.length > 25 ? '${text.substring(0, 25)}...' : text;
      if (!_extractedSymptoms.contains(snippet)) {
        _extractedSymptoms.add(snippet);
      }
    });

    _sendToBackend(text);
  }

  @override
  Widget build(BuildContext context) {
    final lang = widget.state.language;

    return Column(
      children: [
        // Medical Disclaimer Banner & Reset Action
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
              IconButton(
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(),
                icon: const Icon(Icons.refresh_rounded, size: 18, color: Color(0xFFB45309)),
                tooltip: lang == 'bn' ? 'নতুন সেশন' : 'Reset Session',
                onPressed: _resetSession,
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
                Text('CuraAI is searching clinical evidence...', style: TextStyle(fontSize: 11, color: AppColors.lightTextMuted)),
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
              final label = p['label'] as String;
              return ActionChip(
                avatar: const Icon(Icons.auto_awesome, size: 14, color: AppColors.primary),
                label: Text(
                  label.length > 30 ? '${label.substring(0, 30)}...' : label,
                  style: const TextStyle(fontSize: 11),
                ),
                onPressed: _isTyping ? null : () => _handleSelectPrompt(p),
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
                  enabled: !_isTyping,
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
                icon: Icon(
                  Icons.send_rounded,
                  color: _isTyping ? Colors.grey : AppColors.primary,
                ),
                onPressed: _isTyping ? null : _handleSend,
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
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.82),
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
                  if (msg.confidence != null) ...[
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                      decoration: BoxDecoration(
                        color: msg.confidence == 'HIGH'
                            ? const Color(0xFFDCFCE7)
                            : msg.confidence == 'MEDIUM'
                                ? const Color(0xFFFEF3C7)
                                : const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Confidence: ${msg.confidence}',
                        style: TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.bold,
                          color: msg.confidence == 'HIGH'
                              ? const Color(0xFF166534)
                              : msg.confidence == 'MEDIUM'
                                  ? const Color(0xFF92400E)
                                  : const Color(0xFF475569),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            const SizedBox(height: 6),
            Text(
              msg.text,
              style: TextStyle(
                fontSize: 13,
                height: 1.4,
                color: msg.isAi
                    ? (msg.isEmergency ? const Color(0xFF991B1B) : AppColors.lightTextTitle)
                    : Colors.white,
              ),
            ),
            if (msg.citation != null && msg.citation!.isNotEmpty) ...[
              const SizedBox(height: 8),
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: Colors.black.withValues(alpha: 0.04),
                  borderRadius: BorderRadius.circular(4),
                  border: const Border(
                    left: BorderSide(color: AppColors.secondary, width: 3),
                  ),
                ),
                child: Text(
                  'Source: ${msg.citation}',
                  style: const TextStyle(
                    fontSize: 10,
                    fontStyle: FontStyle.italic,
                    color: AppColors.lightTextMuted,
                  ),
                ),
              ),
            ],
            const SizedBox(height: 4),
            Align(
              alignment: Alignment.bottomRight,
              child: Text(
                msg.time,
                style: TextStyle(
                  fontSize: 9,
                  color: msg.isAi ? AppColors.lightTextMuted : Colors.white70,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
