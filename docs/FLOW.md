# TruthLens Wi-Fi Guard — how a check flows

```
 Student joins a Wi-Fi network
            |
            v
 Opens TruthLens Wi-Fi Guard
            |
            v
 (Optional) types the network's name
   e.g. "School Library Wi-Fi"
            |
            +--> Name saved before? --YES--> Show last verdict + date
            |                                   for that name
            NO
            |
            v
 Taps "Check this network"
            |
            v
 +------------------------------------------------------+
 |  Probe suite runs on the network the student is on:  |
 |                                                      |
 |  1. Connection type .... what the device reports     |
 |  2. Interception check . our test page must answer   |
 |                          with its fixed token,       |
 |                          unredirected and unchanged  |
 |  3. Address book, known name .... a well-known name  |
 |                          must resolve properly       |
 |  4. Address book, made-up name .. a name that does   |
 |                          not exist must NOT resolve  |
 |  5. Secure page check .. a secure page must load     |
 |                          without interference        |
 +------------------------------------------------------+
            |
            v
 Each check reports: Passed / Caution / Problem found /
 Could not run — each with one plain-language finding
            |
            v
 +------------------------------------------------------+
 |  Verdict engine combines the findings:               |
 |                                                      |
 |  Interception seen, or address book answering for    |
 |  a made-up name?                                     |
 |        YES -> AVOID SENSITIVE LOGINS                 |
 |        NO  -> Any check failed or raised a caution,  |
 |               or too few checks completed?           |
 |                 YES -> USE WITH CARE                 |
 |                 NO  -> LOOKS SAFE                    |
 +------------------------------------------------------+
            |
            v
 Verdict shown big, with the reasons (the actual
 findings) and one "what to do" line
            |
            v
 Check is saved to History (on the device)
            |
            v
 Student may tap "Remember this network" to save the
 verdict under the network's name
            |
            v
 Next time that name is typed, the last verdict and
 date are shown before the new check even runs
```
