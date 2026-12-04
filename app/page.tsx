import Hero from '@/components/Hero';
import Ticker from '@/components/Ticker';
import Story from '@/components/Story';
import Bento from '@/components/Bento';
import Facts from '@/components/Facts';
import Threats from '@/components/Threats';
import Experts from '@/components/Experts';
import Steps from '@/components/Steps';
import Faq from '@/components/Faq';
import Join from '@/components/Join';

export default function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Story />
      <Bento />
      <Facts />
      <Threats />
      <Experts />
      <Steps />
      <Faq />
      <Join />
    </>
  );
}
