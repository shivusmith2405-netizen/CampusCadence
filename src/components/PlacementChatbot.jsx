import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  ChevronDown, 
  Maximize2, 
  Minimize2,
  CheckCircle2,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const GROQ_MODEL = "qwen/qwen3.8-27b";

export default function PlacementChatbot({ student, drives, resumes, applications, currentRole }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState(() => {
    const firstName = student?.name?.trim() ? student.name.trim().split(' ')[0] : 'there';
    const profileSummary = student?.cgpa 
      ? `(CGPA **${student.cgpa}**, **${student.activeBacklogs || 0} Backlogs**, **${student.branch || 'Engineering'}**)` 
      : '(Complete your profile to unlock customized eligibility checks)';

    return [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: `Hello ${firstName}! 👋 I'm your **Campus Placement Assistant**, powered by **Qwen 3.8**. 

I have access to your live academic records ${profileSummary} and all active campus drives. 

How can I assist you with your campus placements today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isLoading]);

  // Construct context-rich system prompt based on live college placement data
  const buildSystemPrompt = () => {
    const drivesContext = drives.map(d => 
      `- Company: ${d.companyName} | Role: ${d.role} | CTC: ${d.package} (${d.packageBreakup || ''}) | Cutoff: ${d.minCgpa} CGPA | Max Backlogs: ${d.maxBacklogs} | Allowed Branches: ${d.allowedBranches.join(', ')} | Deadline: ${d.deadline} | Date: ${d.driveDate} | Location: ${d.location}`
    ).join('\n');

    const resumesContext = resumes.map(r => 
      `- ${r.name} (${r.category}): Tags: [${r.tags.join(', ')}] ${r.isDefault ? '[PRIMARY DEFAULT]' : ''}`
    ).join('\n');

    const appliedContext = applications
      .filter(a => a.studentId === student.id || a.usn === student.usn)
      .map(a => `- ${a.companyName}: Status "${a.status}", Attached "${a.attachedResumeName || 'N/A'}", Type: ${a.type}`)
      .join('\n');

    return `You are the official Campus Placement Assistant for the Training & Placement Cell at RajaRajeswari College of Engineering, Bengaluru.
You are powered by the Qwen 3.8-27B model running on Groq fast inference.

Current User Context:
- Role: ${currentRole === 'student' ? 'Student' : 'Placement Cell Coordinator'}
- Student Name: ${student.name}
- USN: ${student.usn}
- Branch: ${student.branch} (${student.branchFullName})
- Current Semester: ${student.semester || '7th Semester'}
- Cumulative CGPA: ${student.cgpa} / 10.0
- Active Backlogs: ${student.activeBacklogs}
- Placement Eligibility: ${student.placementCategory || 'Tier-1 Eligible'}

Current Student's Resume Vault:
${resumesContext}

Active Recruitment Drives on Campus:
${drivesContext}

Current Student's Application History:
${appliedContext || 'None applied yet'}

Guidelines for your answers:
1. Provide accurate, practical, and helpful answers regarding eligibility, deadlines, role selection, resume recommendations, and interview preparation.
2. If asked about eligibility for a specific company drive, check the student's actual CGPA (${student?.cgpa || 'not set'}) and active backlogs (${student?.activeBacklogs || 0}) against that company's published cutoffs.
3. If asked which resume to attach, recommend based on the job role requirements and whatever resumes the student has uploaded.
4. Keep responses crisp, well-formatted with markdown bullets, professional, supportive, and friendly.`;
  };

  const evaluateDriveEligibility = (drive) => {
    const hasCgpa = student?.cgpa !== '' && student?.cgpa !== null && student?.cgpa !== undefined && !Number.isNaN(Number(student.cgpa));
    const stuCgpa = hasCgpa ? Number(student.cgpa) : null;
    const stuBacklogs = Number(student?.activeBacklogs ?? 0);
    const stuBranch = student?.branch || '';

    const minCgpa = Number(drive?.minCgpa ?? 0);
    const maxBacklogs = Number(drive?.maxBacklogs ?? 0);
    const allowedBranches = Array.isArray(drive?.allowedBranches) ? drive.allowedBranches : [];

    const reasons = [];
    if (!hasCgpa) {
      reasons.push(`CGPA not set in your profile (cutoff is ${minCgpa})`);
    } else if (stuCgpa < minCgpa) {
      reasons.push(`CGPA ${stuCgpa} is below cutoff ${minCgpa}`);
    }
    if (stuBacklogs > maxBacklogs) {
      reasons.push(`${stuBacklogs} active backlog(s) exceeds max ${maxBacklogs}`);
    }
    if (allowedBranches.length > 0 && stuBranch && !allowedBranches.includes(stuBranch)) {
      reasons.push(`Branch ${stuBranch} is not in [${allowedBranches.join(', ')}]`);
    }

    return {
      eligible: reasons.length === 0,
      hasCgpa,
      reasons
    };
  };

  const generateLocalPlacementReply = (query) => {
    const q = query.toLowerCase();
    const stuName = student?.name || 'Student';
    const stuBranch = student?.branch || 'Not set';
    const stuCgpa = student?.cgpa !== '' && student?.cgpa !== null && student?.cgpa !== undefined
      ? student.cgpa
      : 'Not set';
    const stuBacklogs = student?.activeBacklogs ?? 0;
    const safeDrives = Array.isArray(drives) ? drives : [];
    const safeResumes = Array.isArray(resumes) ? resumes : [];
    const safeApps = (Array.isArray(applications) ? applications : []).filter(
      (a) => a.studentId === student?.id || a.usn?.toUpperCase() === student?.usn?.toUpperCase()
    );

    // 1. Check if query mentions a specific company from live drives
    const matchedDrive = safeDrives.find((d) =>
      d.companyName && q.includes(d.companyName.toLowerCase())
    );

    if (matchedDrive) {
      const check = evaluateDriveEligibility(matchedDrive);
      const bestResume = safeResumes.find((r) => r.isDefault) || safeResumes[0];
      return [
        `**${matchedDrive.companyName} — ${matchedDrive.role}**`,
        `• **Package**: ${matchedDrive.package || 'As per company norms'}`,
        `• **Cutoff**: ${matchedDrive.minCgpa ?? 0} CGPA | Max Backlogs: ${matchedDrive.maxBacklogs ?? 0} | Branches: ${(matchedDrive.allowedBranches || []).join(', ') || 'All'}`,
        `• **Deadline**: ${matchedDrive.deadline || 'TBD'}`,
        '',
        check.eligible
          ? `✅ **You are eligible** (${stuBranch}, CGPA **${stuCgpa}**, **${stuBacklogs}** backlogs).${bestResume ? ` Recommended resume: **${bestResume.name}**.` : ' Upload a resume in Resume Vault to apply.'}`
          : `⚠️ **Not currently eligible**: ${check.reasons.join('; ')}.${!check.hasCgpa ? ' Update your CGPA in your Student Profile first.' : ''}`
      ].join('\n');
    }

    // 2. Resume questions
    if (q.includes('resume') || q.includes('cv') || q.includes('vault')) {
      if (safeResumes.length === 0) {
        return `You currently have **0 resumes** in your Resume Vault. Go to the **Resume Vault** tab to upload a PDF or build an ATS-friendly resume.`;
      }
      const list = safeResumes
        .map((r) => `• **${r.name}** (${(r.tags || [r.tag || 'Tech']).join(', ')})${r.isDefault ? ' — *Default*' : ''}`)
        .join('\n');
      return `You have **${safeResumes.length} resume(s)** in your Resume Vault:\n${list}`;
    }

    // 3. Application status questions
    if (q.includes('application') || q.includes('applied') || q.includes('status') || q.includes('opt')) {
      if (safeApps.length === 0) {
        return `You haven't submitted any applications or opt-outs yet. Check the **Campus Drives** tab to apply for eligible drives.`;
      }
      const list = safeApps
        .map((a) => `• **${a.companyName}**: ${a.status} (Stage: ${a.roundStage || 'Applied'})`)
        .join('\n');
      return `Your current placement submissions (${safeApps.length}):\n${list}`;
    }

    // 4. Eligible drives / general drives query
    if (q.includes('eligible') || q.includes('drive') || q.includes('apply') || q.includes('compan') || q.includes('cutoff')) {
      if (safeDrives.length === 0) {
        return `There are currently **0 active drives** posted in Supabase. Check back soon or contact the Training & Placement Cell.`;
      }
      const eligibleDrives = [];
      const otherDrives = [];
      for (const d of safeDrives) {
        const res = evaluateDriveEligibility(d);
        if (res.eligible) eligibleDrives.push(d);
        else otherDrives.push({ d, reasons: res.reasons });
      }

      const lines = [
        `**Live Eligibility Summary for ${stuName}** (${stuBranch} | CGPA: **${stuCgpa}** | Backlogs: **${stuBacklogs}**):`
      ];
      if (eligibleDrives.length > 0) {
        lines.push(`\n✅ **Eligible Drives (${eligibleDrives.length})**:`);
        eligibleDrives.forEach((d) => {
          lines.push(`• **${d.companyName}** — ${d.role} (${d.package || 'TBD'}, Cutoff ${d.minCgpa} CGPA, Deadline: ${d.deadline || 'TBD'})`);
        });
      } else {
        lines.push(`\n⚠️ **No eligible drives matched right now.**`);
      }
      if (otherDrives.length > 0) {
        lines.push(`\n📋 **Other Active Drives (${otherDrives.length})**:`);
        otherDrives.slice(0, 5).forEach(({ d, reasons }) => {
          lines.push(`• **${d.companyName}** (${d.role}) — ${reasons[0]}`);
        });
      }
      return lines.join('\n');
    }

    // 5. Prep tips
    if (q.includes('prep') || q.includes('tip') || q.includes('interview') || q.includes('coding')) {
      return [
        `**Placement Prep Tips for ${stuBranch}:**`,
        `• **DSA & Coding**: Practice arrays, strings, trees, graphs, and DP daily; focus on clean time/space complexity.`,
        `• **Core CS**: Revise DBMS (SQL joins, normalization), OS (threads, deadlocks), CN (HTTP/TCP), and OOPs.`,
        `• **Resume**: Keep 1-page tailored resumes in your **Resume Vault** and be ready to explain every project end-to-end.`
      ].join('\n');
    }

    // 6. Default helpful summary
    return [
      `Hi **${stuName}**! Here is your live placement snapshot:`,
      `• **Profile**: ${stuBranch} | CGPA: **${stuCgpa}** | Active Backlogs: **${stuBacklogs}**`,
      `• **Active Drives**: **${safeDrives.length}** posted`,
      `• **Resume Vault**: **${safeResumes.length}** resume(s) saved`,
      `• **My Submissions**: **${safeApps.length}** application/opt-out record(s)`,
      '',
      `Try asking: *"Which drives can I apply for?"*, *"How many resumes do I have?"*, or *"Am I eligible for [Company Name]?"*`
    ].join('\n');
  };

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMessageId = `msg-${Date.now()}`;
    const newMessages = [
      ...messages,
      {
        id: userMessageId,
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    setMessages(newMessages);
    setInputMessage('');
    setIsLoading(true);

    const hasValidGroqKey =
      Boolean(GROQ_API_KEY) &&
      GROQ_API_KEY.trim() !== '' &&
      GROQ_API_KEY.trim() !== 'your_groq_api_key_here';

    if (!hasValidGroqKey) {
      const localReply = generateLocalPlacementReply(text);
      setMessages([
        ...newMessages,
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: localReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsLoading(false);
      return;
    }

    try {
      // Build conversation payload for Groq OpenAI-compatible chat completions API
      const conversationPayload = [
        { role: 'system', content: buildSystemPrompt() },
        ...newMessages.map(m => ({
          role: m.role,
          content: m.content
        }))
      ];

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: conversationPayload,
          temperature: 0.6,
          max_tokens: 600
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `API error (${response.status})`);
      }

      const data = await response.json();
      const assistantReply = data.choices?.[0]?.message?.content || generateLocalPlacementReply(text);

      setMessages([
        ...newMessages,
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: assistantReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.warn('Groq API unavailable, using local placement assistant engine:', err?.message);
      const fallbackReply = generateLocalPlacementReply(text);
      setMessages([
        ...newMessages,
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: fallbackReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Conversation cleared. How can I help you with your placement drives today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const starterPrompts = [
    "Am I eligible for PhonePe?",
    "Which resume is best for Oracle Cloud?",
    "What is the cutoff for JPMorgan Chase?",
    "Can you give me coding round prep tips?"
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-sage-600 hover:bg-sage-700 text-white shadow-modal transition-all duration-200 hover:scale-105 active:scale-95 group border border-sage-500/30"
          aria-label="Open Placement Assistant Chatbot"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-sand-200 animate-pulse" />
          </div>
          <div className="text-left">
            <span className="block text-xs font-bold leading-tight">Placement AI</span>
            <span className="block text-[10px] text-sage-100 font-medium">Qwen 3.8 Online</span>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`fixed z-50 bg-surface rounded-2xl shadow-modal border border-border-subtle flex flex-col overflow-hidden transition-all duration-200 animate-in slide-in-from-bottom-5 ${
            isExpanded
              ? 'bottom-4 right-4 left-4 top-20 sm:left-auto sm:w-[540px] sm:h-[85vh]'
              : 'bottom-6 right-6 w-[94vw] sm:w-[400px] h-[580px] max-h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-sage-600 text-white flex items-center justify-center shadow-subtle flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-xs sm:text-sm text-charcoal">Placement Assistant</h3>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sage-50 text-sage-800 border border-sage-200">
                    Qwen 3.8
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-charcoal-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-600" />
                  <span>Groq Fast Inference • RRCE Placement</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200 transition-colors"
                title="Restart Conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:inline-flex p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200 transition-colors"
                title={isExpanded ? "Collapse View" : "Expand View"}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200 transition-colors"
                title="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-sand-50/40 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-sage-100 text-sage-800 border border-sage-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-subtle ${
                    msg.role === 'user'
                      ? 'bg-sage-600 text-white rounded-tr-sm'
                      : msg.isError
                      ? 'bg-clay-50 text-clay-800 border border-clay-200 rounded-tl-sm'
                      : 'bg-white text-charcoal-800 border border-border-subtle rounded-tl-sm'
                  }`}
                >
                  {/* Message body with simple markdown rendering */}
                  <div className="leading-relaxed whitespace-pre-wrap space-y-1 text-xs">
                    {msg.content.split('\n').map((line, idx) => {
                      if (!line.trim()) return <div key={idx} className="h-1" />;
                      
                      // Bold format
                      const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

                      return (
                        <p 
                          key={idx} 
                          dangerouslySetInnerHTML={{ __html: formatted }}
                          className={line.startsWith('- ') ? 'pl-2' : ''}
                        />
                      );
                    })}
                  </div>

                  <span
                    className={`block text-[9px] mt-1 text-right font-mono ${
                      msg.role === 'user' ? 'text-sage-100' : 'text-charcoal-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-sand-200 text-charcoal-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-[10px]">
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-sage-100 text-sage-800 border border-sage-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-border-subtle rounded-2xl rounded-tl-sm px-4 py-3 shadow-subtle">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sage-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-sage-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-sage-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-[11px] text-charcoal-400 ml-1.5 font-mono">Qwen thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Chips (Only if few messages) */}
          {messages.length <= 2 && (
            <div className="px-3 py-2 bg-sand-100/60 border-t border-border-subtle flex flex-wrap gap-1.5">
              {starterPrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSendMessage(prompt)}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-white hover:bg-sand-200 text-charcoal-700 border border-border-subtle transition-colors shadow-subtle text-left truncate max-w-full"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-border-subtle flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about drives, cutoffs, or resumes..."
              value={inputMessage}
              disabled={isLoading}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500 text-xs text-charcoal placeholder-charcoal-400"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-2 rounded-xl bg-sage-600 hover:bg-sage-700 active:bg-sage-800 text-white disabled:opacity-40 transition-colors shadow-subtle flex-shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
