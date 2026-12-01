import { useNavigate } from 'react-router-dom';
import { BookOpen, CalendarDays, Mic, Sparkles } from 'lucide-react';
import DiaryIllustration from '../components/DiaryIllustration.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  { icon: Mic, title: 'Speak or type', text: 'Your voice becomes words on the page.' },
  { icon: CalendarDays, title: 'Every day, saved', text: 'Jump back to any past day in a click.' },
  { icon: BookOpen, title: 'Feels like paper', text: 'Ruled pages and a handwriting font.' },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const subscribed = user?.isSubscribed;

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-5 py-12 text-center sm:py-16">
      <p className="mb-10 inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-4 py-1.5 text-sm text-ink-soft">
        <Sparkles className="size-4 text-sienna" aria-hidden="true" />
        Hello {user?.name?.split(' ')[0]}, your diary is waiting
      </p>

      <div className="animate-rise">
        <DiaryIllustration />
      </div>

      <h1 className="mt-16 font-hand text-5xl font-bold text-ink text-balance sm:text-7xl">
        Start Creating Your Memories
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft text-pretty">
        A calm, private page for every day of your life. Write it down, or simply say it out loud.
      </p>

      <PrimaryButton
        type="button"
        className="mt-9 h-14 px-10 text-lg"
        onClick={() => navigate(subscribed ? '/diary' : '/payment')}
      >
        {subscribed ? 'Open My Diary' : 'Subscribe'}
      </PrimaryButton>

      <ul className="mt-16 grid w-full gap-4 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-2xl border border-line/80 bg-paper/70 p-5 text-left">
            <Icon className="size-5 text-sienna" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-sm text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
