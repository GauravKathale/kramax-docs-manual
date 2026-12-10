---

title: 'Monitoring'
weight: 120

menu:
  main:
    identifier: "user-guide-cockpit"
    parent: "webapps"
    name: "Monitoring"
    pre: "Web application for monitoring and operations"

---


Kramax Monitoring is a web application for monitoring and operations. It provides access to deployed BPMN processes and DMN decisions, allows searching though running and ended instances and performing operations on these.

{{< img src="img/dashboard.png" title="Monitoring Dashboard" >}}

The Monitoring architecture is extensible allowing it to be extended through [plugins][monitoring-plugins].

## Monitoring & History Levels

A big part of Monitoring's functionality relies on historical data, and some of this historical data is only provided through the `FULL` History Level.

Therefore, to gain the full feature set of Monitoring, and not suffer any UX degradation due to unavailable data, [History Level][history-levels] `FULL` should be set.

[monitoring-plugins]: {{< relref "/webapps/cockpit/extend/plugins.md" >}}
[history-levels]: {{< relref "/user-guide/process-engine/history/history-configuration.md#choose-a-history-level" >}}
