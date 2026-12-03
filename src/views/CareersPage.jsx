import Link from "next/link";
import Footer from "../components/Footer.jsx";

const h2Base = "text-[var(--color-heading)] text-[18px] font-normal mb-[10px] max-[500px]:text-[16px]";
const body = "mt-0 mb-[14px] leading-[1.35]";

export default function CareersPage() {
  return (
    <main className="w-[1140px] mx-auto pt-[15px] max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
      <div className="flex justify-between items-start gap-5 max-[900px]:flex-col">
        <div className="flex-1 max-w-[800px] max-[900px]:max-w-full">
          <h2 className={`${h2Base} mt-[10px]`}>Current Openings</h2>
          <ul className="list-disc pl-5 mt-0 mb-[18px]">
            <li className="mb-[6px]"><a href="#">Digital Media Analyst</a></li>
            <li className="mb-[6px]"><a href="#">Social Media Community Manager (Bellevue, WA)</a></li>
          </ul>

          <h2 className={`${h2Base} mt-[25px]`}>Why Work for ClassifiedAds.com?</h2>
          <p className={`${body} after:content-[''] after:clear-both after:table`}>
            <div className="float-right clear-right ml-[15px] mb-[10px] max-w-[350px] text-right max-[500px]:float-none max-[500px]:block max-[500px]:mx-auto max-[500px]:mb-[14px] max-[500px]:text-center">
              <div className="w-[140px] bg-black text-white [font-family:Arial,sans-serif] p-[8px_10px] text-left max-[500px]:w-[130px] dark:bg-[var(--bg-page-tertiary)] dark:text-[var(--text-page)]">
                <div className="text-[16px] leading-[1.1] border-b border-[#444] pb-1 mb-1">Seattle<br/>Business</div>
                <div className="flex items-center gap-[6px]">
                  <span className="text-[#d12229] text-[38px] font-bold leading-none tracking-[-2px] max-[500px]:text-[30px]">100</span>
                  <span className="text-[8px] leading-[1.1] uppercase">WASHINGTON'S<br/><strong className="text-[13px]">BEST</strong><br/>COMPANIES<br/>TO WORK FOR</span>
                </div>
              </div>
            </div>
            ClassifiedAds.com provides a unique opportunity to work for one of the fastest growing technology
            companies in the Seattle area. We&rsquo;ve already accomplished a lot in our history:
          </p>

          <ul className="list-disc pl-5 mt-0 mb-[18px]">
            <li className="mb-[6px]">Grown to become one of the largest classified ads websites reaching over 5 million people per month</li>
            <li className="mb-[6px]">Named as one of the Best Companies to Work For by <a href="#">Seattle Business magazine</a> 5 years in a row</li>
            <li className="mb-[6px]">Recognized as an Inc. 5000 <a href="#">Fastest Growing Companies</a> in the U.S.</li>
            <li className="mb-[6px]">Profitable each year since we&rsquo;ve launched</li>
            <li className="mb-[6px]">
              A fun place to work with a no bullshit mentality. We work hard but we also have fun as a company.
            </li>
            <li className="mb-[6px]">
              Excellent benefits which include: health insurance, 401k matched, 3 weeks paid vacation,
              drinks/coffee/snacks/games, team events offsite, quarterly company events, flexible work hours and
              meetings only when needed.
            </li>
          </ul>

          <p className={body}>
            We did all of this while bootstrapping ourselves with no outside funding. We were founded by Edward Yim,
            a successful serial-entrepreneur, active <a href="#">Angel Investor</a>, <a href="#">TechStars mentor</a>, and a member of
            Seattle&rsquo;s <a href="#">Top 40 Under 40</a>.
          </p>

          <p className={body}>
            We are building a company for the long-haul. We offer extraordinary opportunities for talented, driven
            people. We have been able to accomplish so much and have grown so fast because of the talent and hard
            work of the people who have chosen to join our team. We have a core philosophy of recognizing
            individual, team, and company achievements in very tangible ways.
          </p>

          <h2 className={`${h2Base} mt-[25px]`}>Who Are We Looking For?</h2>
          <p className={body}>
            We are looking for people who are similarly focused. Who are looking for a company that prides itself on
            giving people significant opportunities, the latitude to take risks, and grow professionally. All
            without the bureaucratic nightmare of a large company, but with a proven profitable business
            model that&rsquo;s missing from early stage startups. We have a collaborative culture where
            everyone&rsquo;s input is valued and everyone including the CEO is willing to roll up their sleeves to
            get the job done.This creates an environment where all team members have the opportunity to work side
            by side with the CEO.
          </p>
          <p className={body}>
            If opportunity and potential for impact is important to you then ClassifiedAds.com is a good fit. We are
            looking for people who are focused on finding a company that allows them to learn, grow, and have a
            direct impact on our business.
          </p>
          <p className={body}>
            If you don&rsquo;t see a position listed that matches your qualifications but feel you would be a good
            fit based on our core values and think you can make a difference in our business, send your resume and a
            cover letter to <a href="mailto:jobs@classifiedads.com">jobs@classifiedads.com</a>.
          </p>

          <h2 className={`${h2Base} mt-[25px]`}>Our Core Values:</h2>
          <ul className="list-disc pl-5 mt-0 mb-[18px]">
            <li className="mb-[6px]">
              <strong>Passion:</strong> We love what we do and we strive to be the very best at what we do. Our work
              is part of who we are.
            </li>
            <li className="mb-[6px]">
              <strong>Individual Responsibility:</strong> We believe in holding ourselves and our colleagues
              accountable. We deliver on our promises. We trust people to use good judgment and to make appropriate
              decisions.
            </li>
            <li className="mb-[6px]">
              <strong>Meritocracy:</strong> We encourage the open sharing of ideas and vigorous debate. We make
              decisions based on data and merit, not politics and personal attacks.
            </li>
            <li className="mb-[6px]">
              <strong>Empowerment:</strong> We have the authority to get things done. We take action because we
              recognize a need, not because we&rsquo;re told what to do. We make decisions and we move fast. If you
              need something to get your job done, we will provide it.
            </li>
            <li className="mb-[6px]">
              <strong>Risk Taking:</strong> We&rsquo;re always thinking about how we can improve, we don&rsquo;t
              simply accept the status quo. We take calculated risks, learn from our mistakes and grow in our
              successes.
            </li>
            <li className="mb-[6px]">
              <strong>No Assholes:</strong> We treat people and ideas with respect, we enjoy the people we work with
              and we succeed as a team.
            </li>
          </ul>
        </div>
        <div className="w-[150px] flex flex-col gap-3 text-right mt-[10px] max-[900px]:hidden">
          <Link href="/about" className="text-[var(--color-careers-link)] text-[11px] no-underline hover:underline">About Us</Link>
          <Link href="/careers" className="text-[var(--color-careers-link)] text-[11px] no-underline hover:underline">Careers</Link>
          <Link href="/contact" className="text-[var(--color-careers-link)] text-[11px] no-underline hover:underline">Contact</Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}
