#!/usr/bin/env node

/**
 * Demo: run the doc sentiment analyzer against sample technical docs.
 *
 * Usage:  node demo.js
 */

const { analyzeDocs, printReport } = require("./analyzer");

// ---------------------------------------------------------------------------
// Sample technical documentation data
// ---------------------------------------------------------------------------

const sampleDocs = [
  {
    title: "Getting Started Guide",
    hits: 12500,
    avgTimeSpentSec: 320,
    content: `
      This guide provides a simple and straightforward introduction to the
      framework. The setup process is intuitive and well-documented, making it
      easy for new users to get started quickly. The API is clean, efficient
      and user-friendly. Install the module and import the class to begin.
      Configuration is flexible and the examples are comprehensive. This is a
      reliable and modern solution that we recommend for all new projects.
    `,
  },
  {
    title: "Advanced Configuration Reference",
    hits: 8200,
    avgTimeSpentSec: 540,
    content: `
      The configuration system provides powerful and flexible options for
      customising the framework. Note that some parameter combinations can be
      complex and may require workaround solutions for edge cases. The syntax
      for nested configuration objects is verbose but comprehensive. See the
      API reference for the full type interface. Setup of the module requires
      careful attention to method signatures and return types.
    `,
  },
  {
    title: "Migration Guide v2 to v3",
    hits: 15000,
    avgTimeSpentSec: 90,
    content: `
      Migrating from v2 to v3 involves several breaking changes. The old API
      is deprecated and many methods have been removed. Users may find the
      process frustrating due to inconsistent error messages and missing
      documentation for certain edge cases. Some workaround hacks are needed
      for unsupported features. The upgrade is tedious and complicated,
      especially for large projects with complex configurations. Warning:
      there are known incompatible changes with older plugins.
    `,
  },
  {
    title: "Plugin Development Tutorial",
    hits: 4300,
    avgTimeSpentSec: 480,
    content: `
      This tutorial walks through building a plugin from scratch. The process
      is straightforward and the examples are clear and helpful. The plugin
      interface is elegant and well-documented with a stable API. Each method
      and class is explained with useful code examples. The function signatures
      are simple and the module system is lightweight and efficient. We
      recommend following the setup steps in order for a smooth experience.
    `,
  },
  {
    title: "Troubleshooting & FAQ",
    hits: 18000,
    avgTimeSpentSec: 45,
    content: `
      This page covers common error messages and crash reports. If you
      encounter a fail during install or configuration, check the setup
      steps below. Many issues are caused by outdated or incompatible
      dependencies. Warning: some workaround solutions may cause unstable
      behaviour. The function reference for error handling is incomplete and
      missing several edge cases. Known limitation: the module does not
      support concurrent parameter updates.
    `,
  },
  {
    title: "REST API Reference",
    hits: 11000,
    avgTimeSpentSec: 410,
    content: `
      The REST API exposes a comprehensive set of endpoints for interacting
      with the system. Each method returns a well-structured object with
      clear type definitions. The interface is scalable and secure, with
      robust authentication. Setup requires an API key parameter. See the
      example configuration for quick setup. The reference includes helpful
      code samples for every function. Response syntax is intuitive and
      efficient to parse.
    `,
  },
];

// ---------------------------------------------------------------------------
// Run analysis and print results
// ---------------------------------------------------------------------------

console.log();
console.log("Analysing %d technical documents...\n", sampleDocs.length);

const results = analyzeDocs(sampleDocs);
printReport(results);

// ---------------------------------------------------------------------------
// Custom-weighted analysis (prioritise engagement over text sentiment)
// ---------------------------------------------------------------------------

console.log();
console.log("Re-analysing with engagement-heavy weights (text=0.3, engagement=0.7)...\n");

const engagementResults = analyzeDocs(sampleDocs, { text: 0.3, engagement: 0.7 });
printReport(engagementResults);
