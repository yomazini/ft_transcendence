import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What does RedditLens do?",
    answer:
      "It reads Reddit threads for you. You give it a post, a subreddit, a keyword or a user, and it returns the mood of the comments, the most upvoted opinions, and a strategy report (SWOT and Blue Ocean).",
  },
  {
    question: "Where does the data come from?",
    answer:
      "Only from public Reddit posts and comments, collected through the official Reddit API. Private messages and private communities are never read.",
  },
  {
    question: "How long does an analysis take?",
    answer:
      "Usually one to three minutes, depending on how many comments there are. You can close the page; you get a notification when it is ready.",
  },
  {
    question: "Can I look at my competitors?",
    answer:
      "Yes. Run an analysis on the competitor's subreddit or on a keyword with their name, and see what their users praise and complain about.",
  },
  {
    question: "Can I trust what the AI writes?",
    answer:
      "Check it. Every report is built from real comments, the top comments are listed under it, and the chat answers quote the comments they used.",
  },
  {
    question: "Can my team use it too?",
    answer:
      "Yes. Invite people to your organization and pick a role: Admins manage everything, Analysts run analyses, Viewers read reports.",
  },
];

export function FAQSection() {
  return (
    <section
      id="faq"
      className="border-b py-24"
    >
      <div className="mx-auto max-w-4xl px-6">

        {/* Heading */}

        <div className="text-center">

          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            FAQ
          </span>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Questions people ask
          </h2>

          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Short answers. Ask us on the contact page if yours is missing.
          </p>

        </div>

        {/* Accordion */}

        <Accordion
          // type="single"
          defaultValue={["item-0"]}
          className="mt-16"
        >
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
            >
              <AccordionTrigger className="text-left text-lg font-semibold">
                {faq.question}
              </AccordionTrigger>

              <AccordionContent className="leading-7 text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

      </div>
    </section>
  );
}