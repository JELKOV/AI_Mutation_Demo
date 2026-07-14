import { useState } from "react";

import { APP_TABS } from "./content/presentationData.js";
import ActualTestView from "./views/ActualTestView.jsx";
import MutationToolsView from "./views/MutationToolsView.jsx";
import PresentationView from "./views/PresentationView.jsx";

function App() {
  const [activeTab, setActiveTab] = useState("presentation");
  const selectedTab = APP_TABS.find((tab) => tab.id === activeTab);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand" aria-label="AdMarket Mutation Lab">
          <span>AM</span>
          <div>
            <strong>변이 테스트</strong>
            <small>Mutation Testing · AdMarket Demo</small>
          </div>
        </div>

        <nav className="primary-tabs" role="tablist" aria-label="발표 화면 선택">
          {APP_TABS.map((tab) => (
            <button
              key={tab.id}
              id={`${tab.id}-tab`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`${tab.id}-panel`}
              className={activeTab === tab.id ? "active" : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main
        id={`${activeTab}-panel`}
        className="app-main"
        role="tabpanel"
        aria-labelledby={`${activeTab}-tab`}
        aria-label={selectedTab.description}
      >
        {activeTab === "presentation" && (
          <PresentationView
            onOpenTools={() => setActiveTab("tools")}
            onOpenTest={() => setActiveTab("actual-test")}
          />
        )}
        {activeTab === "tools" && (
          <MutationToolsView onOpenTest={() => setActiveTab("actual-test")} />
        )}
        {activeTab === "actual-test" && <ActualTestView />}
      </main>
    </div>
  );
}

export default App;
