'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Phone, Coffee, Calendar, MapPin, Clock } from 'lucide-react';

export default function Home() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Array<{role: string, content: string}>>([]);

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthesisRef.current = window.speechSynthesis;

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcriptText = event.results[current][0].transcript;

          if (event.results[current].isFinal) {
            setTranscript(transcriptText);
            handleVoiceCommand(transcriptText);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      setTranscript('');
      setResponse('');
    }
  };

  const speak = (text: string) => {
    if (isMuted || !synthesisRef.current) return;

    synthesisRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    synthesisRef.current.speak(utterance);
  };

  const handleVoiceCommand = async (command: string) => {
    const lowerCommand = command.toLowerCase();

    const newHistory = [...conversationHistory, { role: 'user', content: command }];
    setConversationHistory(newHistory);

    let aiResponse = '';

    // Restaurant-specific responses
    if (lowerCommand.includes('reservation') || lowerCommand.includes('book') || lowerCommand.includes('table')) {
      aiResponse = "I'd be happy to help you make a reservation at The Grand NYC. We have availability for lunch from 11 AM to 3 PM, and dinner from 5 PM to 11 PM. What date and time would work best for you? You can also call us directly at 212-555-0100.";
    } else if (lowerCommand.includes('menu') || lowerCommand.includes('food') || lowerCommand.includes('dish')) {
      aiResponse = "Our menu features contemporary American cuisine with a New York twist. Popular dishes include our 45-day dry-aged ribeye, lobster risotto, pan-seared scallops, and our signature truffle burger. We also offer vegetarian, vegan, and gluten-free options. Would you like to hear about our seasonal specials?";
    } else if (lowerCommand.includes('hour') || lowerCommand.includes('open') || lowerCommand.includes('close')) {
      aiResponse = "The Grand NYC is open Tuesday through Sunday. We serve lunch from 11 AM to 3 PM, and dinner from 5 PM to 11 PM. We're closed on Mondays. Our bar stays open until midnight on weekends.";
    } else if (lowerCommand.includes('location') || lowerCommand.includes('address') || lowerCommand.includes('where')) {
      aiResponse = "We're located in the heart of Manhattan at 123 Fifth Avenue, New York, NY 10010. We're just two blocks from Madison Square Park. The nearest subway stations are 23rd Street on the N, R, and W lines.";
    } else if (lowerCommand.includes('price') || lowerCommand.includes('cost') || lowerCommand.includes('expensive')) {
      aiResponse = "Our price range is upscale dining. Appetizers range from $18 to $32, main courses from $38 to $85, and desserts from $14 to $18. We also offer a chef's tasting menu for $125 per person, and $185 with wine pairings.";
    } else if (lowerCommand.includes('wine') || lowerCommand.includes('drink') || lowerCommand.includes('cocktail') || lowerCommand.includes('bar')) {
      aiResponse = "We have an extensive wine list featuring over 200 selections from around the world, with a focus on American and European vintages. Our craft cocktail menu includes classics and house specialties. We also offer a full bar with premium spirits and seasonal craft beers.";
    } else if (lowerCommand.includes('dress code') || lowerCommand.includes('attire') || lowerCommand.includes('wear')) {
      aiResponse = "Our dress code is smart casual to business casual. We recommend collared shirts for gentlemen, and no athletic wear please. Jackets are not required but many guests choose to dress elegantly for the experience.";
    } else if (lowerCommand.includes('parking') || lowerCommand.includes('valet')) {
      aiResponse = "We offer complimentary valet parking for dinner guests. There's also a public parking garage two blocks away on 24th Street. Street parking is available but can be challenging in this area.";
    } else if (lowerCommand.includes('private') || lowerCommand.includes('event') || lowerCommand.includes('party')) {
      aiResponse = "Yes, we have two private dining rooms available for events. The Skyline Room accommodates up to 40 guests, and the Garden Room seats up to 80. We can customize menus for corporate events, weddings, and special celebrations. Please call our events manager at 212-555-0105.";
    } else if (lowerCommand.includes('special') || lowerCommand.includes('deal') || lowerCommand.includes('promotion')) {
      aiResponse = "This month we're featuring a winter tasting menu with seasonal ingredients. We also offer a three-course pre-theater menu for $65, available from 5 to 6:30 PM. Happy hour is Tuesday through Friday from 4 to 7 PM with half-price cocktails and appetizers.";
    } else if (lowerCommand.includes('chef')) {
      aiResponse = "Our Executive Chef, Marcus Wellington, trained at Le Bernardin and The French Laundry. He brings 20 years of experience to The Grand NYC, focusing on seasonal ingredients and innovative techniques while honoring classic flavors.";
    } else if (lowerCommand.includes('vegetarian') || lowerCommand.includes('vegan') || lowerCommand.includes('allergy') || lowerCommand.includes('dietary')) {
      aiResponse = "We absolutely accommodate dietary restrictions and allergies. We have dedicated vegetarian and vegan options, and our kitchen can modify dishes for gluten-free, dairy-free, and nut allergies. Please inform your server of any dietary needs when you arrive.";
    } else if (lowerCommand.includes('thank') || lowerCommand.includes('thanks')) {
      aiResponse = "You're very welcome! Is there anything else I can help you with today? We look forward to welcoming you to The Grand NYC.";
    } else if (lowerCommand.includes('hello') || lowerCommand.includes('hi ') || lowerCommand.includes('hey')) {
      aiResponse = "Hello! Welcome to The Grand NYC's voice assistant. I'm here to help you with reservations, menu information, hours, location, and any other questions about our restaurant. How can I assist you today?";
    } else {
      aiResponse = "I'd be happy to help you with that. At The Grand NYC, I can assist with reservations, menu details, hours of operation, location information, pricing, dietary accommodations, private events, and more. What would you like to know?";
    }

    setResponse(aiResponse);
    setConversationHistory([...newHistory, { role: 'assistant', content: aiResponse }]);
    speak(aiResponse);
  };

  const quickActions = [
    { icon: Calendar, label: 'Make Reservation', query: 'I want to make a reservation' },
    { icon: Coffee, label: 'View Menu', query: 'Tell me about your menu' },
    { icon: Clock, label: 'Hours', query: 'What are your hours?' },
    { icon: MapPin, label: 'Location', query: 'Where are you located?' },
  ];

  const handleQuickAction = (query: string) => {
    setTranscript(query);
    handleVoiceCommand(query);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-amber-400">The Grand NYC</h1>
              <p className="text-slate-400 text-sm mt-1">Contemporary American Fine Dining</p>
            </div>
            <Phone className="w-8 h-8 text-amber-400" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Voice Assistant Interface */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-700 p-8 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2">AI Voice Assistant</h2>
            <p className="text-slate-400">Click the microphone and speak your question</p>
          </div>

          {/* Voice Control */}
          <div className="flex justify-center items-center gap-6 mb-8">
            <button
              onClick={toggleListening}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse shadow-lg shadow-red-500/50'
                  : 'bg-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-500/50'
              }`}
            >
              {isListening ? <MicOff className="w-12 h-12" /> : <Mic className="w-12 h-12" />}
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                isMuted
                  ? 'bg-slate-600 hover:bg-slate-500'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              {isMuted ? <VolumeX className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
            </button>
          </div>

          {/* Status */}
          <div className="text-center mb-6">
            {isListening && (
              <p className="text-amber-400 font-medium animate-pulse">Listening...</p>
            )}
            {isSpeaking && (
              <p className="text-green-400 font-medium animate-pulse">Speaking...</p>
            )}
            {!isListening && !isSpeaking && (
              <p className="text-slate-400">Ready to help</p>
            )}
          </div>

          {/* Transcript & Response */}
          {transcript && (
            <div className="mb-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
              <p className="text-sm text-slate-400 mb-1">You said:</p>
              <p className="text-white">{transcript}</p>
            </div>
          )}

          {response && (
            <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/30">
              <p className="text-sm text-amber-400 mb-1">Assistant:</p>
              <p className="text-white">{response}</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 text-center">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAction(action.query)}
                className="bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 hover:border-amber-500/50 rounded-xl p-6 transition-all transform hover:scale-105"
              >
                <action.icon className="w-8 h-8 text-amber-400 mx-auto mb-3" />
                <p className="text-sm font-medium">{action.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Restaurant Info Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <Clock className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Hours</h3>
            <p className="text-slate-400 text-sm">Tue-Sun: 11AM-11PM</p>
            <p className="text-slate-400 text-sm">Closed Mondays</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <MapPin className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Location</h3>
            <p className="text-slate-400 text-sm">123 Fifth Avenue</p>
            <p className="text-slate-400 text-sm">New York, NY 10010</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <Phone className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Contact</h3>
            <p className="text-slate-400 text-sm">212-555-0100</p>
            <p className="text-slate-400 text-sm">info@thegrandnyc.com</p>
          </div>
        </div>

        {/* Conversation History */}
        {conversationHistory.length > 0 && (
          <div className="mt-8 bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <h3 className="text-xl font-semibold mb-4">Conversation History</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {conversationHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-slate-700/50 ml-8'
                      : 'bg-amber-500/10 mr-8'
                  }`}
                >
                  <p className="text-xs text-slate-400 mb-1">
                    {msg.role === 'user' ? 'You' : 'Assistant'}
                  </p>
                  <p className="text-sm">{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 backdrop-blur-sm mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>&copy; 2025 The Grand NYC. All rights reserved.</p>
          <p className="mt-1">Powered by AI Voice Assistant Technology</p>
        </div>
      </footer>
    </div>
  );
}
