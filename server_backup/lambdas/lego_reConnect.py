import json
import boto3
import os

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('lego_couples')
from botocore.exceptions import ClientError
dynamodb_client = boto3.client('dynamodb')
apigatewaymanagementapi = boto3.client('apigatewaymanagementapi', endpoint_url=os.getenv('API_GATEWAY_ENDPOINT'))



def lambda_handler(event, context):
    print(event)
    try:
        #get the connectionId
        body = json.loads(event['body'])
        user_id = body['userId']
        start_auto_color = body['startAutoColor']
        print("startAutoColor", start_auto_color)
        print("user_id", user_id)

        connection_id = event['requestContext']['connectionId']
        print("new connection_id" , connection_id)

        #change the connectionId
        response = table.update_item(
            Key={'ID': user_id, 'startAutoColor': start_auto_color},
            UpdateExpression='SET connectionId = :val1',
            ExpressionAttributeValues={':val1': connection_id}
        )
        #update the client that change done
        the_body = { "action" : "reconnected", "connection_id" : connection_id, "ansStatus" : "reconnected"}
        send2client(connection_id, the_body)

        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Connection ID updated successfully'})
        }
    except Exception as e:
        print("reconnect failed for: " + user_id)
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Error updating connection ID', 'error': str(e)})
        }

 #send the information to the client   
def send2client(connection_id, the_body):
    print("in send2client. connection_id: ", connection_id)
    if connection_id:
        print("in send2client. after if: ")
        try:
            response = apigatewaymanagementapi.post_to_connection(
                ConnectionId=connection_id,
                Data=json.dumps(the_body)
            )
            print('Message sent successfully')
            return {'statusCode': 200, 'body': json.dumps({'message': 'Message sent successfully'})}
        except ClientError as error:
            print('Error sending message: %s', error)
            return {'statusCode': 500, 'body': json.dumps({'message': 'Failed to send message'})}
