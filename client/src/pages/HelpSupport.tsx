import { useMemo, useState, type FormEvent } from "react";
import {
  Search,
  MessageCircle,
  Mail,
  BookOpen,
  ChevronDown,
  LifeBuoy,
  Send,
} from "lucide-react";

const faqs = [
  {
    question: "How do I add a new candidate?",
    category: "Candidates",
    answer:
      "Open Candidates from the sidebar and click Add Candidate. Complete the candidate details and save the form.",
  },
  {
    question: "How do I create a job opening?",
    category: "Jobs",
    answer:
      "Open the Jobs section, select Create Job, enter the job details and publish or save it as a draft.",
  },
  {
    question: "How can I schedule an interview?",
    category: "Interviews",
    answer:
      "Go to Interviews and select Schedule Interview. Choose a candidate, job, interviewer, date, time and interview mode.",
  },
  {
    question: "Can I export analytics reports?",
    category: "Analytics",
    answer:
      "Open Analytics and use Export Report to download the available summary metrics as a CSV file.",
  },
  {
    question: "Can I change my account details?",
    category: "Account",
    answer:
      "Open Settings and select My Profile. Update your details and select Save Changes.",
  },
  {
    question: "Is my data saved permanently?",
    category: "Account",
    answer:
      "The current demonstration stores data in application memory. Persistent database storage will be available after backend integration.",
  },
];

const HelpSupport = () => {
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  const filteredFaqs = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return faqs;

    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query)
    );
  }, [search]);

  const handleSupportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!subject.trim() || !message.trim()) return;

    const mailto = `mailto:support@gethire.example?subject=${encodeURIComponent(
      `[${category}] ${subject}`
    )}&body=${encodeURIComponent(message)}`;

    window.location.href = mailto;
    setFeedback("Your email application has been opened to send this request.");
  };

  return (
    <div className="space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/70 to-[#111114] p-7 sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-violet-300">
            getHire Help Centre
          </span>

          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            How can we help you?
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Find answers, learn how to use getHire, or contact our support team.
          </p>

          <div className="relative mt-7">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for help..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950/80 py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Explore help resources
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "Documentation",
              description: "Learn about the main getHire features.",
              action: "Browse FAQs",
            },
            {
              icon: MessageCircle,
              title: "Contact support",
              description: "Send a message about an issue.",
              action: "Get assistance",
            },
            {
              icon: LifeBuoy,
              title: "Account help",
              description: "Find help with account settings.",
              action: "View account FAQs",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={() => {
                  if (item.title === "Contact support") {
                    document
                      .getElementById("support-form")
                      ?.scrollIntoView({ behavior: "smooth" });
                  } else {
                    document
                      .getElementById("faq-section")
                      ?.scrollIntoView({ behavior: "smooth" });
                    setSearch(
                      item.title === "Account help" ? "Account" : ""
                    );
                  }
                }}
                className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 text-left transition hover:border-violet-500/50"
              >
                <div className="mb-4 inline-flex rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <Icon size={20} />
                </div>

                <h3 className="font-medium text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-zinc-500">
                  {item.description}
                </p>

                <span className="mt-4 block text-xs font-medium text-violet-400">
                  {item.action} →
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="faq-section">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">
            Frequently asked questions
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Answers to common questions about getHire.
          </p>
        </div>

        <div className="space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-8 text-center">
              <Search className="mx-auto text-zinc-500" size={24} />
              <p className="mt-3 text-sm text-zinc-400">
                No matching questions found.
              </p>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const originalIndex = faqs.indexOf(faq);
              const open = activeFaq === originalIndex;

              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-zinc-800 bg-[#111114]"
                >
                  <button
                    onClick={() =>
                      setActiveFaq(open ? null : originalIndex)
                    }
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <div>
                      <span className="text-xs text-violet-400">
                        {faq.category}
                      </span>
                      <p className="mt-1 text-sm font-medium text-white">
                        {faq.question}
                      </p>
                    </div>

                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-zinc-500 transition ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {open && (
                    <div className="border-t border-zinc-800 px-5 py-4 text-sm leading-6 text-zinc-400">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <section
        id="support-form"
        className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-7"
      >
        <div className="mb-6">
          <div className="mb-3 inline-flex rounded-xl bg-violet-500/10 p-3 text-violet-400">
            <Mail size={20} />
          </div>

          <h2 className="text-lg font-semibold text-white">
            Still need help?
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Describe your issue and we'll prepare a support email.
          </p>
        </div>

        <form onSubmit={handleSupportSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-zinc-400">
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              >
                <option>General</option>
                <option>Account</option>
                <option>Candidates</option>
                <option>Jobs</option>
                <option>Interviews</option>
                <option>Technical issue</option>
              </select>
            </label>

            <label className="text-sm text-zinc-400">
              Subject
              <input
                required
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Briefly describe your issue"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              />
            </label>
          </div>

          <label className="block text-sm text-zinc-400">
            Message
            <textarea
              required
              rows={5}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Tell us more about the issue..."
              className="mt-2 w-full resize-y rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
            />
          </label>

          {feedback && (
            <p className="text-sm text-emerald-400">{feedback}</p>
          )}

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500"
          >
            <Send size={16} />
            Prepare support email
          </button>
        </form>

        <p className="mt-4 text-xs text-zinc-600">
          Demo note: replace the placeholder support email with a real
          support address before deployment. Ticket submission will be
          connected to the backend later.
        </p>
      </section>
    </div>
  );
};

export default HelpSupport;