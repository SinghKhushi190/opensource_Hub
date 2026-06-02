/**
 * OpenSourceHub — Application Core Execution Architecture
 * Fully State-Driven Business Logic and Data Layer
 */

const appEngine = (function () {
  // --- Private System State Isolation Variables ---
  let primaryDataset = [];
  let executionFilteredSet = [];
  let cacheBookmarkedSet = JSON.parse(
    localStorage.getItem("osh_saved_matrix") || "[]",
  );

  let currentActivePage = 1;
  const RECORDS_PER_VIEWPORT = 12;

  let structuralTopicFilter = "";
  let technicalLangFilter = "";
  let activeSortingSelection = "stars";
  let realTimeSearchQuery = "";
  let operationsDebounceTimer = null;

  // GitHub REST API Request Blueprint Target Arrays
  const TARGET_API_QUERIES = [
    'label:"good first issue" is:public archived:false',
    'label:"beginner friendly" is:public archived:false',
    'label:"good-first-issue" is:public archived:false',
  ];

  // Contextual Semantic Mapping for Granular Topic Matching Framework
  const CONTEXT_SEMANTIC_MAP = {
    web: [
      "react",
      "vue",
      "angular",
      "svelte",
      "nextjs",
      "html",
      "css",
      "frontend",
      "web",
      "browser",
      "ui",
    ],
    cli: [
      "cli",
      "terminal",
      "shell",
      "command-line",
      "bash",
      "commandline",
      "script",
    ],
    data: [
      "data",
      "database",
      "sql",
      "pandas",
      "analytics",
      "visualization",
      "nosql",
    ],
    ai: [
      "machine-learning",
      "ai",
      "deep-learning",
      "nlp",
      "neural",
      "pytorch",
      "tensorflow",
      "llm",
    ],
    security: [
      "security",
      "cryptography",
      "authentication",
      "oauth",
      "privacy",
      "cyber",
    ],
    devtools: [
      "devtools",
      "developer-tools",
      "vscode",
      "ide",
      "build-tools",
      "webpack",
      "compiler",
      "git",
    ],
    docs: ["documentation", "docs", "wiki", "markdown", "tutorial", "guide"],
  };

  // --- Core Lifecycle Initialization Methods ---
  function initApp() {
    bindInterfaceEventHandlers();
    refreshSystemBookmarksCounter();
    renderSavedSidebarPayload();
    interrogateGitHubRemoteEndpoints();
  }

  // --- DOM Event Mapping Interface Register ---
  function bindInterfaceEventHandlers() {
    // Topic Filtering Nodes
    document
      .getElementById("topic-runtime-chips")
      .addEventListener("click", (event) => {
        const selectedChip = event.target.closest("[data-topic-token]");
        if (!selectedChip) return;

        document
          .querySelectorAll("[data-topic-token]")
          .forEach((btn) => btn.classList.remove("active"));
        selectedChip.classList.add("active");
        structuralTopicFilter = selectedChip.dataset.topicToken;
        executeFilterSortPipeline();
      });

    // Language Filtering Nodes
    document
      .getElementById("language-runtime-chips")
      .addEventListener("click", (event) => {
        const selectedChip = event.target.closest("[data-lang-token]");
        if (!selectedChip) return;

        document
          .querySelectorAll("[data-lang-token]")
          .forEach((btn) => btn.classList.remove("active"));
        selectedChip.classList.add("active");

        const parsedLanguage = selectedChip.dataset.langToken;
        if (parsedLanguage !== technicalLangFilter) {
          technicalLangFilter = parsedLanguage;
          interrogateGitHubRemoteEndpoints();
        }
      });

    // Sort Criteria Dropdown Handler
    document
      .getElementById("sorting-criteria-node")
      .addEventListener("change", (event) => {
        activeSortingSelection = event.target.value;
        executeFilterSortPipeline();
      });

    // Real-Time Search Handler with Anti-Flood Debounce
    document
      .getElementById("search-field")
      .addEventListener("input", (event) => {
        realTimeSearchQuery = event.target.value;
        clearTimeout(operationsDebounceTimer);
        operationsDebounceTimer = setTimeout(() => {
          executeFilterSortPipeline();
        }, 300);
      });

    // Global Command Hotkey Registration (Ctrl/Cmd + K Focus)
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        document.getElementById("search-field").focus();
      }
    });

    // Primary Utility Triggers Connectors
    document
      .getElementById("trigger-refresh")
      .addEventListener("click", interrogateGitHubRemoteEndpoints);

    // Sliding Sidebar Interface Interactivity Controls
    const drawerPanelNode = document.getElementById(
      "app-bookmarks-drawer-panel",
    );
    const drawerMaskNode = document.getElementById("app-drawer-mask-overlay");

    document
      .getElementById("trigger-saved-drawer")
      .addEventListener("click", () => {
        drawerPanelNode.classList.add("is-visible");
        drawerMaskNode.classList.add("is-visible");
      });

    const closeDrawerAction = () => {
      drawerPanelNode.classList.remove("is-visible");
      drawerMaskNode.classList.remove("is-visible");
    };

    document
      .getElementById("dismiss-saved-drawer")
      .addEventListener("click", closeDrawerAction);
    drawerMaskNode.addEventListener("click", closeDrawerAction);
  }

  // --- Remote Async API Transaction Orchestrator ---
  async function interrogateGitHubRemoteEndpoints() {
    switchSystemDisplayState("loading");
    primaryDataset = [];

    const targetedSortParameter =
      activeSortingSelection === "updated" ? "updated" : "stars";

    // Construct requests utilizing specialized search parameter keys
    const communicationEndpoints = TARGET_API_QUERIES.map((baseQuery) => {
      let absoluteQueryString = baseQuery;
      if (technicalLangFilter) {
        absoluteQueryString += ` language:${technicalLangFilter}`;
      }
      if (realTimeSearchQuery.trim()) {
        absoluteQueryString += ` ${realTimeSearchQuery.trim()}`;
      }
      return `https://api.github.com/search/repositories?q=${encodeURIComponent(absoluteQueryString)}&sort=${targetedSortParameter}&order=desc&per_page=30`;
    });

    try {
      const structuralAsyncResponses = await Promise.allSettled(
        communicationEndpoints.map((uri) =>
          fetch(uri).then((res) => {
            if (!res.ok)
              throw new Error(`HTTP System Failure: status ${res.status}`);
            return res.json();
          }),
        ),
      );

      const processingCollisionPreventionCache = new Set();

      for (const singleResolution of structuralAsyncResponses) {
        if (singleResolution.status !== "fulfilled") continue;
        const rawPayloadData = singleResolution.value;
        if (!rawPayloadData.items) continue;

        for (const operationalItem of rawPayloadData.items) {
          if (processingCollisionPreventionCache.has(operationalItem.id))
            continue;
          processingCollisionPreventionCache.add(operationalItem.id);
          primaryDataset.push(operationalItem);
        }
      }

      if (primaryDataset.length === 0) {
        switchSystemDisplayState("empty");
        updateInterfaceCountersMetrics(0, 0, 0);
        return;
      }

      executeFilterSortPipeline();
    } catch (criticalSystemError) {
      switchSystemDisplayState("error");
      document.getElementById("error-output-terminal").textContent =
        `API Protocol Disruption: ${criticalSystemError.message || "Rate limit threshold exceeded or upstream network loss."}`;
    }
  }

  // --- Business Logic Data Transformations Pipeline ---
  function executeFilterSortPipeline() {
    let transformationWorkspace = [...primaryDataset];

    // Evaluate Topic Structural Array Containment
    if (structuralTopicFilter && CONTEXT_SEMANTIC_MAP[structuralTopicFilter]) {
      const matchCriteriaTokens = CONTEXT_SEMANTIC_MAP[structuralTopicFilter];
      transformationWorkspace = transformationWorkspace.filter((repoItem) => {
        const structuralAggregateString = [
          repoItem.name,
          repoItem.description || "",
          ...(repoItem.topics || []),
        ]
          .join(" ")
          .toLowerCase();
        return matchCriteriaTokens.some((token) =>
          structuralAggregateString.includes(token),
        );
      });
    }

    // Client-side Fail-safe Filter for Input Query Substring Matching
    if (realTimeSearchQuery.trim()) {
      const sanitizedToken = realTimeSearchQuery.toLowerCase();
      transformationWorkspace = transformationWorkspace.filter((repoItem) => {
        return [
          repoItem.name,
          repoItem.full_name,
          repoItem.description || "",
          ...(repoItem.topics || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(sanitizedToken);
      });
    }

    // Sorting Metric Evaluations
    if (activeSortingSelection === "stars") {
      transformationWorkspace.sort(
        (a, b) => b.stargazers_count - a.stargazers_count,
      );
    } else if (activeSortingSelection === "updated") {
      transformationWorkspace.sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
      );
    } else if (activeSortingSelection === "issues") {
      transformationWorkspace.sort(
        (a, b) => b.open_issues_count - a.open_issues_count,
      );
    } else if (activeSortingSelection === "forks") {
      transformationWorkspace.sort((a, b) => b.forks_count - a.forks_count);
    }

    executionFilteredSet = transformationWorkspace;
    currentActivePage = 1;

    // Metrics Recalculations
    const extractedTechnologiesLanguages = new Set(
      transformationWorkspace.map((item) => item.language).filter(Boolean),
    );
    const dynamicTotalIssuesAggregation = transformationWorkspace.reduce(
      (accumulator, activeNode) =>
        accumulator + (activeNode.open_issues_count || 0),
      0,
    );

    updateInterfaceCountersMetrics(
      transformationWorkspace.length,
      dynamicTotalIssuesAggregation,
      extractedTechnologiesLanguages.size,
    );
    renderTargetedPaginationSlice();
  }

  // --- Dynamic Interface Generation Viewports Layer ---
  function renderTargetedPaginationSlice() {
    const DOMGridRoot = document.getElementById("main-repositories-grid-root");
    const analyticalTotalCount = executionFilteredSet.length;
    const computedTotalPages = Math.ceil(
      analyticalTotalCount / RECORDS_PER_VIEWPORT,
    );

    const operationalSliceStartIndex =
      (currentActivePage - 1) * RECORDS_PER_VIEWPORT;
    const arraySegmentSlice = executionFilteredSet.slice(
      operationalSliceStartIndex,
      operationalSliceStartIndex + RECORDS_PER_VIEWPORT,
    );

    if (arraySegmentSlice.length === 0) {
      switchSystemDisplayState("empty");
      return;
    }

    switchSystemDisplayState("grid");
    DOMGridRoot.innerHTML = "";

    arraySegmentSlice.forEach((repositoryNode, linearIndex) => {
      const customDOMElementCard = constructSemanticRepoCard(
        repositoryNode,
        linearIndex,
      );
      DOMGridRoot.appendChild(customDOMElementCard);
    });

    renderSystemPaginationControls(computedTotalPages);

    const runtimeResultsSummaryNode = document.getElementById(
      "runtime-results-summary",
    );
    runtimeResultsSummaryNode.innerHTML = `Showing <strong>${operationalSliceStartIndex + 1}–${Math.min(operationalSliceStartIndex + RECORDS_PER_VIEWPORT, analyticalTotalCount)}</strong> of <strong>${analyticalTotalCount}</strong> verified repositories`;
  }

  // Pure Component Structural Construction Engine Method
  function constructSemanticRepoCard(repoData, staggeredIndex) {
    const identityMatchResult = cacheBookmarkedSet.some(
      (storedElement) => storedElement.id === repoData.id,
    );

    const humanizedChronologyString = computeTimeElapsedMetric(
      repoData.updated_at,
    );
    const starQuantityDisplay = scaleNumericOutputPrecision(
      repoData.stargazers_count,
    );
    const forkQuantityDisplay = scaleNumericOutputPrecision(
      repoData.forks_count,
    );
    const resolvableIssuesQuantity = repoData.open_issues_count || 0;

    const strategicTierComplexity =
      repoData.stargazers_count < 1200 ? "easy" : "popular";
    const strategicTierLabel =
      strategicTierComplexity === "easy"
        ? "Great for beginners"
        : "High activity";

    const functionalTruncatedTopicsCollection = (repoData.topics || []).slice(
      0,
      3,
    );

    const dynamicCardOuterContainer = document.createElement("div");
    dynamicCardOuterContainer.className = `repo-card${identityMatchResult ? " bookmarked" : ""}`;
    dynamicCardOuterContainer.style.animationDelay = `${staggeredIndex * 30}ms`;

    dynamicCardOuterContainer.innerHTML = `
      <div class="card-top-decorator"></div>
      <div>
        <div class="card-header-block">
          <div class="repo-meta-identity">
            <div class="repo-heading-name" title="${repoData.full_name}">${repoData.name}</div>
            <div class="repo-sub-owner">${repoData.owner?.login || "anonymous"}</div>
          </div>
          <div class="action-icon-cluster">
            <button class="btn-icon-square bookmark-toggle-btn${identityMatchResult ? " active" : ""}" title="Toggle storage index tracking matrix" data-id="${repoData.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="${identityMatchResult ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </button>
            <a class="btn-icon-square" href="${repoData.html_url}" target="_blank" rel="noopener noreferrer" title="Route direct to GitHub repository root">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>
        </div>
        <div class="repo-abstract-desc">${repoData.description || "No system structural summary parameters explicitly documented."}</div>
        <div class="pill-container">
          ${repoData.language ? `<span class="ui-pill lang-spec">${repoData.language}</span>` : ""}
          <span class="ui-pill ${strategicTierComplexity === "easy" ? "difficulty-easy" : "difficulty-pop"}">${strategicTierLabel}</span>
          ${functionalTruncatedTopicsCollection.map((topicTag) => `<span class="ui-pill">${topicTag}</span>`).join("")}
        </div>
      </div>
      <div class="card-footer-metrics">
        <div class="metric-unit" title="Stargazers absolute capacity count">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          ${starQuantityDisplay}
        </div>
        <div class="metric-unit" title="Derivative network branch forks count">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
          ${forkQuantityDisplay}
        </div>
        <div class="metric-unit" title="Chronological push synchronization activity metric">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${humanizedChronologyString}
        </div>
        ${resolvableIssuesQuantity > 0 ? `<div class="issue-count-badge">${resolvableIssuesQuantity} tasks</div>` : ""}
      </div>
    `;

    // Internal Event Listener binding directly to local context instance logic channel
    dynamicCardOuterContainer
      .querySelector(".bookmark-toggle-btn")
      .addEventListener("click", (event) => {
        event.stopPropagation();
        executeBookmarkToggleSequence(repoData, dynamicCardOuterContainer);
      });

    return dynamicCardOuterContainer;
  }

  function renderSystemPaginationControls(totalCalculatedPages) {
    const appPaginationRootNode = document.getElementById(
      "app-pagination-grid-root",
    );
    if (totalCalculatedPages <= 1) {
      appPaginationRootNode.innerHTML = "";
      return;
    }

    let semanticButtonHTMLConstruct = "";
    semanticButtonHTMLConstruct += `<button class="page-node-btn" ${currentActivePage === 1 ? "disabled" : ""} data-navigate-target="${currentActivePage - 1}">‹</button>`;

    for (
      let linearPageIndex = 1;
      linearPageIndex <= totalCalculatedPages;
      linearPageIndex++
    ) {
      if (
        linearPageIndex === 1 ||
        linearPageIndex === totalCalculatedPages ||
        Math.abs(linearPageIndex - currentActivePage) <= 2
      ) {
        semanticButtonHTMLConstruct += `<button class="page-node-btn${linearPageIndex === currentActivePage ? " active" : ""}" data-navigate-target="${linearPageIndex}">${linearPageIndex}</button>`;
      } else if (Math.abs(linearPageIndex - currentActivePage) === 3) {
        semanticButtonHTMLConstruct += `<span style="color: var(--text-muted); font-size: 13px; display: flex; align-items: center; padding: 0 4px;">…</span>`;
      }
    }

    semanticButtonHTMLConstruct += `<button class="page-node-btn" ${currentActivePage === totalCalculatedPages ? "disabled" : ""} data-navigate-target="${currentActivePage + 1}">›</button>`;
    appPaginationRootNode.innerHTML = semanticButtonHTMLConstruct;

    // Delegated Capture Matrix on Page Button Click Paths
    appPaginationRootNode.onclick = (clickEvent) => {
      const targetedBtn = clickEvent.target.closest("[data-navigate-target]");
      if (!targetedBtn) return;
      currentActivePage = parseInt(targetedBtn.dataset.navigateTarget, 10);
      renderTargetedPaginationSlice();
      document.querySelector("main").scrollIntoView({ behavior: "smooth" });
    };
  }

  // --- LocalStorage Client Cache Synchronization Layer ---
  function executeBookmarkToggleSequence(targetRepoPayload, UIElementRef) {
    const dynamicArrayMatchIndex = cacheBookmarkedSet.findIndex(
      (storedNode) => storedNode.id === targetRepoPayload.id,
    );
    const UIActionToggleBtn = UIElementRef.querySelector(
      ".bookmark-toggle-btn",
    );

    if (dynamicArrayMatchIndex >= 0) {
      // Identity exists: Execute Extraction operations pathway
      cacheBookmarkedSet.splice(dynamicArrayMatchIndex, 1);
      UIElementRef.classList.remove("bookmarked");
      UIActionToggleBtn.classList.remove("active");
      UIActionToggleBtn.querySelector("svg").setAttribute("fill", "none");
    } else {
      // Zero record baseline: Injection operations protocol
      cacheBookmarkedSet.push({
        id: targetRepoPayload.id,
        name: targetRepoPayload.name,
        full_name: targetRepoPayload.full_name,
        html_url: targetRepoPayload.html_url,
        language: targetRepoPayload.language,
        description: targetRepoPayload.description,
      });
      UIElementRef.classList.add("bookmarked");
      UIActionToggleBtn.classList.add("active");
      UIActionToggleBtn.querySelector("svg").setAttribute(
        "fill",
        "currentColor",
      );
    }

    localStorage.setItem(
      "osh_saved_matrix",
      JSON.stringify(cacheBookmarkedSet),
    );
    refreshSystemBookmarksCounter();
    renderSavedSidebarPayload();
  }

  function refreshSystemBookmarksCounter() {
    const numericTrackerLength = cacheBookmarkedSet.length;
    const UIBadgeDisplayNode = document.getElementById("bookmark-counter-ui");
    if (numericTrackerLength > 0) {
      UIBadgeDisplayNode.textContent = numericTrackerLength;
      UIBadgeDisplayNode.style.display = "inline-block";
    } else {
      UIBadgeDisplayNode.style.display = "none";
    }
  }

  function renderSavedSidebarPayload() {
    const sideDrawerRenderRoot = document.getElementById(
      "drawer-render-viewport-root",
    );
    if (cacheBookmarkedSet.length === 0) {
      sideDrawerRenderRoot.innerHTML =
        '<div class="state-message-sub" style="text-align: center; padding-top: 40px;">No records indexed internally.<br/>Map bookmarks on key repository nodes.</div>';
      return;
    }

    sideDrawerRenderRoot.innerHTML = cacheBookmarkedSet
      .map(
        (repoItem) => `
      <div class="saved-list-card">
        <div class="saved-card-details">
          <div class="saved-repo-title">${repoItem.name}</div>
          <div class="saved-repo-meta">${repoItem.full_name} ${repoItem.language ? "· " + repoItem.language : ""}</div>
        </div>
        <a class="btn-icon-square" href="${repoItem.html_url}" target="_blank" rel="noopener noreferrer" style="flex-shrink:0;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </a>
        <button class="btn-remove-link" data-remove-target="${repoItem.id}" title="Sever cache association">&times;</button>
      </div>
    `,
      )
      .join("");

    // Native Closure Binding inside Drawer Context Block
    sideDrawerRenderRoot.onclick = (clickEvent) => {
      const deletionTrigger = clickEvent.target.closest("[data-remove-target]");
      if (!deletionTrigger) return;
      const TargetNumericID = parseInt(
        deletionTrigger.dataset.removeTarget,
        10,
      );

      cacheBookmarkedSet = cacheBookmarkedSet.filter(
        (node) => node.id !== TargetNumericID,
      );
      localStorage.setItem(
        "osh_saved_matrix",
        JSON.stringify(cacheBookmarkedSet),
      );
      refreshSystemBookmarksCounter();
      renderSavedSidebarPayload();

      // Mirror UI visual frame update to active visible cards if current references exist
      document
        .querySelectorAll(".repo-card.bookmarked")
        .forEach((visibleCard) => {
          const toggleBtnRef = visibleCard.querySelector(
            ".bookmark-toggle-btn",
          );
          if (
            toggleBtnRef &&
            parseInt(toggleBtnRef.dataset.id, 10) === TargetNumericID
          ) {
            visibleCard.classList.remove("bookmarked");
            toggleBtnRef.classList.remove("active");
            toggleBtnRef.querySelector("svg").setAttribute("fill", "none");
          }
        });
    };
  }

  // --- Analytical Counter Statistics Display Controller ---
  function updateInterfaceCountersMetrics(
    targetReposVal,
    targetIssuesVal,
    targetLangsVal,
  ) {
    animateNumericalCounterEngine("metric-total-repos", targetReposVal);
    animateNumericalCounterEngine("metric-total-issues", targetIssuesVal);
    animateNumericalCounterEngine("metric-total-langs", targetLangsVal);
  }

  function animateNumericalCounterEngine(
    targetDOMElementID,
    absoluteTerminalValue,
  ) {
    const targetedUINode = document.getElementById(targetDOMElementID);
    if (!targetedUINode) return;

    let processingVariableValue = 0;
    const computedStepIncrement = Math.ceil(absoluteTerminalValue / 25) || 1;

    targetedUINode.innerHTML = `<span>0</span>`;
    const computationalIntervalTracker = setInterval(() => {
      processingVariableValue = Math.min(
        processingVariableValue + computedStepIncrement,
        absoluteTerminalValue,
      );
      targetedUINode.innerHTML = `<span>${scaleNumericOutputPrecision(processingVariableValue)}</span>`;
      if (processingVariableValue >= absoluteTerminalValue) {
        clearInterval(computationalIntervalTracker);
      }
    }, 20);
  }

  // --- Utility Mathematical Formatting Engines ---
  function scaleNumericOutputPrecision(numericalDataValue) {
    if (numericalDataValue >= 1000) {
      return (numericalDataValue / 1000).toFixed(1).replace(".0", "") + "k";
    }
    return String(numericalDataValue);
  }

  function computeTimeElapsedMetric(rawISOTimestamp) {
    const instanceChronologyDelta =
      (new Date() - new Date(rawISOTimestamp)) / 1000;
    if (instanceChronologyDelta < 86400) return "today";
    if (instanceChronologyDelta < 604800)
      return `${Math.floor(instanceChronologyDelta / 86400)}d ago`;
    if (instanceChronologyDelta < 2592000)
      return `${Math.floor(instanceChronologyDelta / 604800)}w ago`;
    if (instanceChronologyDelta < 31536000)
      return `${Math.floor(instanceChronologyDelta / 2592000)}mo ago`;
    return `${Math.floor(instanceChronologyDelta / 31536000)}yr ago`;
  }

  function switchSystemDisplayState(explicitTargetState) {
    document.getElementById("state-rendering-loading").style.display =
      explicitTargetState === "loading" ? "block" : "none";
    document.getElementById("state-rendering-error").style.display =
      explicitTargetState === "error" ? "block" : "none";
    document.getElementById("state-rendering-empty").style.display =
      explicitTargetState === "empty" ? "block" : "none";
    document.getElementById("main-repositories-grid-root").style.display =
      explicitTargetState === "grid" ? "grid" : "none";
    document.getElementById("app-pagination-grid-root").style.display =
      explicitTargetState === "grid" ? "flex" : "none";

    if (explicitTargetState !== "grid") {
      document.getElementById("runtime-results-summary").textContent = "";
    }
  }

  // Expose specific explicit orchestration handles to global engine architecture context safely
  return {
    initialize: initApp,
    reloadPayload: interrogateGitHubRemoteEndpoints,
  };
})();

// Structural Application Bootstrapping Invocation
document.addEventListener("DOMContentLoaded", () => {
  appEngine.initialize();
});
