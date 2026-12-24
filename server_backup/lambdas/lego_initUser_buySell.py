# called by route: initUser of the WebSocket API lego_Couples (used only by legoBuyCellCollor)
# creates the participant's record in lego_couples, with the connection and pair IDs lego_send_message needs.
# lego_couples is shared with "auto color" and "ogen" (they write through the initUser function URL).
# Their records have no connectionId, and this function never overwrites them.
import json
import os
import boto3
from botocore.exceptions import ClientError

table = boto3.resource('dynamodb').Table(os.environ['TABLE_NAME'])


def lambda_handler(event, context):
    request = event['requestContext']
    connection_id = request['connectionId']
    try:
        body = json.loads(event['body'])
        item = {
            'connectionId': connection_id,
            'ID': str(body['userId']),
            'startAutoColor': body['startAutoColor'],
            'group': body.get('group'),
            'pairName': body['pairName'],
            'myPairId': str(body['myPairId'])
        }
        if body.get('experimentId'):
            item['experimentId'] = str(body['experimentId'])
        # a new record, or a new run of a record this program created
        table.put_item(
            Item=item,
            ConditionExpression='attribute_not_exists(ID) OR attribute_exists(connectionId)'
        )
    except ClientError as error:
        if error.response['Error']['Code'] == 'ConditionalCheckFailedException':
            print('ID already used by another program: ' + item['ID'])
            refuse(request, connection_id)
            return {'statusCode': 409, 'body': json.dumps({'message': 'ID already used by another program'})}
        print('Error saving data:', error)
        return {'statusCode': 500, 'body': json.dumps({'message': 'Failed to save data'})}
    except (KeyError, TypeError, ValueError) as error:
        print('Bad request:', repr(error))
        return {'statusCode': 400, 'body': json.dumps({'message': 'Bad request'})}
    return {'statusCode': 200, 'body': json.dumps({'message': 'Data received and stored successfully'})}


def refuse(request, connection_id):
    # tell the client and close its connection, so its times and offers don't reach the other program's record
    try:
        api = boto3.client('apigatewaymanagementapi',
                           endpoint_url='https://' + request['domainName'] + '/' + request['stage'])
        api.post_to_connection(ConnectionId=connection_id, Data=json.dumps(
            {'ansStatus': 'idInUse', 'message': 'ID already used by another program'}))
        api.delete_connection(ConnectionId=connection_id)
    except ClientError as error:
        print('Could not close the connection:', error)
