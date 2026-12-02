import { getHelpSections } from "../services/classifiedsApi.js";
import Footer from "../components/Footer.jsx";

const answersMap = {
  "How do I post an ad?":
    'You can post a free ad at any time by simply clicking the "Post an Ad" link at the top of any page. This will guide you through our simple posting process where you will be able to select a category and location for your ad, provide a title and a description, select an expiration date and upload up to 5 pictures. You can also click here to post an ad now.',
  "How do I edit my ad?":
    'You can edit your ad by logging in to your account and going to the Your Stuff page. From there, select which ad you want to change and click "Edit". Similar to the ad posting process, the editing page will allow you to change anything on your ad including the category, location, title, description, and your contact information.',
  "How do I renew my ad?":
    'Three days before your ad is set to expire a "Renew" button will appear on the Your Stuff page next to the ad. Simply click the button to renew your ad. Our system will also send you an email with an option to renew your ad before your ad expires.',
  "How do I delete my ad?":
    'You can delete your ad by logging in to your account and going to the Your Stuff page. From there, select the ad you want to remove and click "Delete". A pop up message will appear asking if you are sure you want to delete the ad.',
  "How do I add or remove pictures?":
    'You can add or remove pictures by logging in to your account and going to the Your Stuff page. From there, select the ad you want to change and click "Edit". Scroll down to the Images field where you can manage the pictures for your ad.',
};

const placeholderAnswer =
  "Please refer to our full Terms of Use and Privacy Policy, or contact our support team for more detailed information regarding this specific question.";

export default function HelpPage() {
  const sections = getHelpSections();

  return (
    <main className="w-[1140px] mx-auto pt-6 pb-10 [font-family:Verdana,Geneva,sans-serif] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <div className="border border-[var(--border-fraud)] bg-[var(--bg-fraud)] p-[16px_20px] mb-6">
        <p className="text-[var(--text-fraud)] font-bold m-[0_0_8px] text-[14px]">
          Avoid scams and fraud
        </p>

        <p className="text-[var(--text-page-muted)] m-0 text-[12px] leading-[1.5]">
          Signs of fraud: wire transfer, money order, cashier checks, payment
          via gift cards, shipping, escrow, "transaction protection",
          "guarantee". Be safe by dealing locally.{" "}
          <a href="#" className="text-[var(--color-link)]">
            Read more
          </a>
        </p>
      </div>

      <h1 className="text-[var(--color-link)] text-[18px] font-normal m-[0_0_20px]">
        Help for common questions
      </h1>

      <p className="text-[14px] mb-6 text-[var(--text-page)]">
        If your question is not answered below, please{" "}
        <a href="#" className="underline text-[var(--color-link)]">
          contact us
        </a>
        .
      </p>

      <div className="flex gap-[30px] max-[900px]:flex-col">
        <aside className="w-[280px] shrink-0 p-4 pb-10 h-fit bg-[var(--bg-page-help)] border border-[var(--border-help)] max-[900px]:w-full">
          {sections.map((section) => (
            <section key={section.group} className="mb-6 last:mb-0">
              <h2 className="text-[16px] font-normal mb-3 text-[var(--color-link)]">
                {section.group}
              </h2>

              <ul className="list-none pl-3 m-0">
                {section.questions.map((question) => (
                  <li key={question} className="mb-2">
                    <a
                      href={`#${question.replace(/[^a-zA-Z0-9]/g, "-")}`}
                      className="text-[11px] underline text-[var(--color-link)]"
                    >
                      {question}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>


        <section className="flex-1">
          <div className="space-y-2">
            {(() => {
              let idx = 0;
              const showTutorial = new Set([0, 1, 2, 9, 11]);
              return sections.map((section) => (
                <div key={`content-${section.group}`} className="space-y-2">
                  {section.questions.map((question) => {
                    const i = idx++;
                    return (
                      <article
                        key={`ans-${question}`}
                        id={question.replace(/[^a-zA-Z0-9]/g, "-")}
                        className="px-3 py-2 bg-[var(--bg-page)] border border-[var(--border-subtle)] dark:bg-[var(--bg-page-alt)] dark:border-[var(--border-primary)]"
                      >
                        <h2 className="text-[16px] font-normal m-0 mb-1 text-[var(--color-heading)]">
                          {question}
                        </h2>

                        <p className="text-[12px] leading-[1.5] m-0 mb-2 text-[var(--text-page)]">
                          {answersMap[question] || placeholderAnswer}
                        </p>

                        <div className="flex justify-between items-center">
                          {showTutorial.has(i) && (
                            <a
                              href="#"
                              className="text-[12px] underline text-[var(--color-link)]"
                            >
                              View Tutorial
                            </a>
                          )}
                          {!showTutorial.has(i) && <span />}
                          <a
                            href="#"
                            className="text-[12px] underline text-[var(--color-link)]"
                          >
                            Top of the page
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ));
            })()}
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
