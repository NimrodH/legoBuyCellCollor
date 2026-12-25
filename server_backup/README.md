# Server backup

A copy of the AWS server code this program uses (region `us-east-1`), taken from AWS on 2026-12-24. **Changing these files does not change the live server.** After a change in AWS, copy the new code here.

The other LEGO programs also use some of these functions and tables, so check them before changing anything in AWS.

| File | Lambda | File name in AWS | Runtime | Environment variables | Used by |
|---|---|---|---|---|---|
| `lambdas/lego_api2db.js` | `lego_api2db` | `index.js` | nodejs14.x | - | `GET /model` of the REST API: reads the recorded models |
| `lambdas/lego_users_data.js` | `lego_users_data` | `index.js` | nodejs14.x | - | `POST /users` of the REST API: saves the actions |
| `lambdas/lego_recordModel.js` | `lego_recordModel` | `index.js` | nodejs14.x | - | `POST /model` of the REST API: saves a recorded model (record mode) |
| `lambdas/lego_initUser_buySell.py` | `lego_initUser_buySell` | `lambda_function.py` | python3.13 | `TABLE_NAME` | WebSocket route `initUser`: creates the participant's record |
| `lambdas/lego_send_message.py` | `lego_send_message` | `index.py` | python3.13 | `API_GATEWAY_ENDPOINT`, `CONNECTIONS_TABLE` | WebSocket route `offerSeconds`: offers and deal |
| `lambdas/lego_update_time.js` | `lego_update_time` | `index.js` | nodejs16.x | `API_GATEWAY_ENDPOINT`, `TABLE_NAME` | WebSocket route `updateTime`: part times |
| `lambdas/lego_ping.py` | `lego_ping` | `lambda_function.py` | python3.13 | `API_GATEWAY_ENDPOINT` | WebSocket route `ping` |
| `lambdas/lego_reConnect.py` | `lego_reConnect` | `lambda_function.py` | python3.13 | `API_GATEWAY_ENDPOINT` | WebSocket route `updateUserConnectionInfo` |
| `lambdas/logo_connect.js` | `logo_connect` | `index.js` | nodejs16.x | - | WebSocket route `$connect` |
| `lambdas/lego_disconnect.py` | `lego_disconnect` | `index.py` | python3.13 | `TABLE_NAME` | WebSocket route `$disconnect` |

The WebSocket API is `lego_Couples` (`8j2tm9v9f1`, stage `production`), route selection `$request.body.action`. `TABLE_NAME` and `CONNECTIONS_TABLE` are `lego_couples`. `API_GATEWAY_ENDPOINT` is `https://8j2tm9v9f1.execute-api.us-east-1.amazonaws.com/production/` (`wss://` instead of `https://` in `lego_update_time`).

- `tables.json`: the structure of the DynamoDB tables: `lego_recordModel` (recorded models), `lego_users` (action log), `lego_couples` (one record per participant). The data itself is not backed up here.
- `rest_api_templates.json`: how the REST API passes the query parameters to the Lambdas. A new field must be added there too.

## Protection (set in AWS on 2026-12-25)

These settings also affect the other LEGO programs that use the same APIs and tables.

- **`POST /model` is blocked**, so nobody can overwrite the reference models. The Save button of `record` mode fails in all the LEGO programs, without a message in the app. Two settings block it:
  1. Lambda `lego_recordModel`: reserved concurrency 0. This is the real block.
  2. API Gateway `logorest`, stage `development`, method `POST /model`: rate 0, burst 0. Alone it is not reliable: a few requests still pass.
- **To record a model**, remove both settings (they take up to a minute to work), save, and then set both again.
- **Request limits:** 50 per second, burst 100, on `logorest` (stage `development`) and `lego_Couples` (stage `production`). Before that `logorest` had 10000 and 5000. Refused requests are not sent again, so raise the limits before running a very large group.
- **Point-in-time recovery** is on for `lego_recordModel`, `lego_users` and `lego_couples`: any moment in the last 35 days, not before 2026-12-25 06:48 UTC. A restore creates a new table, and the data must then be copied back.

## Restoring a function

To restore a function, paste its file into the function under its file name in AWS. AWS no longer allows creating new functions with the old Node.js runtimes. In a newer runtime, the code must first be moved to AWS SDK v3.
