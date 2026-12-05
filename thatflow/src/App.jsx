import { AdaptationToast, Footer, SuggestionBanner, TopBar } from './components/chrome.jsx';
import { Inspector } from './components/Inspector.jsx';
import { Onboarding } from './components/Onboarding.jsx';
import { LAYOUT_COMPONENTS } from './layouts/layouts.jsx';
import { FlowProvider, useFlow } from './state/FlowContext.jsx';
import { useAdaptiveLoop, useBehaviourTracking, useThemeTokens } from './state/hooks.js';

function Shell() {
  const { dispatch, profile } = useFlow();
  useThemeTokens(profile);
  useBehaviourTracking(dispatch, profile.tokens.layout);
  useAdaptiveLoop();
  const Layout = LAYOUT_COMPONENTS[profile.tokens.layout];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] tf-btn">
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="mx-auto max-w-7xl px-4 transition-all duration-500" key={profile.tokens.layout}>
        <Layout profile={profile} />
      </main>
      <Footer />
      <AdaptationToast />
      <SuggestionBanner />
      <Inspector />
      <Onboarding />
    </>
  );
}

export default function App() {
  return (
    <FlowProvider>
      <Shell />
    </FlowProvider>
  );
}
