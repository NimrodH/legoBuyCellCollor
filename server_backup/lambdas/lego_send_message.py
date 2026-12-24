import json
import boto3
import os

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(os.getenv('CONNECTIONS_TABLE'))

def lambda_handler(event, context):
    print("Event:", event)
    body = json.loads(event['body'])

    user_id = body['userId']
    start_auto_color = body['startAutoColor']
    seconds_offered = body['secondsOffered']
    part1_time = body['part1Time']
    print("before try")
    try:
        #update my record in the database with my offer and mypart1time
        update_table_with_seconds_offered(user_id, start_auto_color, seconds_offered, part1_time)
        #get my record to use myConnectionId later and ID of myPair to allowreding its record 
        my_connection_info = get_my_pair_info(user_id, start_auto_color)
        #get the record of my pair to use know if he live (connected) and his offer and connectionId from DB
        pair_info = get_pair_info(my_connection_info['myPair'], my_connection_info['pairAutoColor'])
        
        #///this not send message to client and exit the lambda (we will stay with default message to wait that client created  )
        #(if pair is not connected we act in the same way. he need to reconnect and end part1 - we will handle it elsewhere
        if not pair_info['pairSecondsOffered']:
            print("pair is still playing, we quit and wait him to rerun this function")
            return respond_with_message('pair is still playing', 'wait')
        
        do_deal = calculate_deal(start_auto_color, seconds_offered, pair_info['pairSecondsOffered'])
        #update deal results in each record
        update_deal_done(user_id, start_auto_color, do_deal)
        update_deal_done(my_connection_info['myPair'], my_connection_info['pairAutoColor'], do_deal)
        
        # to send the two offered times and the deal result with status continue
        response_body = create_response_body(do_deal, pair_info['pairSecondsOffered'], seconds_offered)
        send_message_to_clients(my_connection_info['myConnectionId'], pair_info['pairConnectionId'], response_body)
        print("after send_message_to_clients")
        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Message sent successfully'})
        }
    except Exception as error:
        print('Exception Error:', error)
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Failed to process request'})
        }

def update_table_with_seconds_offered(user_id, start_auto_color, seconds_offered, part1_time):
    params = {
        'TableName': os.getenv('CONNECTIONS_TABLE'),
        'Key': {'ID': user_id, 'startAutoColor': start_auto_color},
        'UpdateExpression': 'set secondsOffered = :seconds, part1Time = :part1Time',
        'ExpressionAttributeValues': {':seconds': seconds_offered, ':part1Time': part1_time},
        'ReturnValues': 'ALL_NEW',
    }
    print("update_table_with_seconds_offered1")
    table.update_item(**params)
    print("update_table_with_seconds_offered2")

def get_my_pair_info(user_id, start_auto_color):
    params = {
        'TableName': os.getenv('CONNECTIONS_TABLE'),
        'Key': {'ID': user_id, 'startAutoColor': start_auto_color},
    }
    response = table.get_item(**params)
    if 'Item' not in response:
        raise Exception('Item not found')

    my_connection_id = response['Item']['connectionId']
    my_pair = response['Item']['myPairId']
    pair_auto_color = 'NO' if start_auto_color == 'YES' else 'YES'
    return {'myConnectionId': my_connection_id, 'myPair': my_pair, 'pairAutoColor': pair_auto_color}

def get_pair_info(my_pair, pair_auto_color):
    params = {
        'TableName': os.getenv('CONNECTIONS_TABLE'),
        'Key': {'ID': my_pair, 'startAutoColor': pair_auto_color},
        'ConsistentRead': True
    }
    response = table.get_item(**params)
    print("response", response)
    #todo: if not such record other not started
    #    if no secondsOffered in response other not finish yet (and maybe not connected any more?)
    if 'Item' not in response:
        raise Exception('Item_pair not found')

    pair_connection_id = response['Item']['connectionId']
    pair_seconds_offered = response['Item']['secondsOffered']
    return {'pairConnectionId': pair_connection_id, 'pairSecondsOffered': pair_seconds_offered}

def calculate_deal(start_auto_color, seconds_offered, pair_seconds_offered):
    if start_auto_color == 'YES':
        return int(seconds_offered) <= int(pair_seconds_offered)
    else:
        return int(seconds_offered) >= int(pair_seconds_offered)

def update_deal_done(user_id, start_auto_color, do_deal):
    params = {
        'TableName': os.getenv('CONNECTIONS_TABLE'),
        'Key': {'ID': user_id, 'startAutoColor': start_auto_color},
        'UpdateExpression': 'set dealDone = :deal',
        'ExpressionAttributeValues': {':deal': do_deal},
        'ReturnValues': 'ALL_NEW',
    }
    table.update_item(**params)

def create_response_body(do_deal, pair_seconds_offered, my_seconds_offered):
    return {
        'message': 'deal results are ' + str(do_deal),
        'ansStatus': 'continue',
        'isdealDone': do_deal,
        'pairSecondsOffered': pair_seconds_offered,
        'mySecondsOffered': my_seconds_offered
    }

def send_message_to_clients(my_connection_id, pair_connection_id, response_body):##############
    apigatewaymanagementapi = boto3.client('apigatewaymanagementapi', endpoint_url=os.getenv('API_GATEWAY_ENDPOINT'))
    print("apigatewaymanagementapi", apigatewaymanagementapi)
    print("response_body", response_body)
    print("my_connection_id", my_connection_id)
    try:
        send_to_one_client(my_connection_id, response_body )
    except apigw_client.exceptions.GoneException:
        print(f"me {my_connection_id} disconnected.")
        # Optionally remove the connection_id from your database
    except Exception as e:
        print(f"Error sending message to pair {connection_id}: {e}")        
    try:
        send_to_one_client(pair_connection_id, response_body )
    except apigw_client.exceptions.GoneException:
        print(f"pair {pair_connection_id} disconnected.")
        send_to_one_client(my_connection_id, {'ansStatus': 'pair_disconnected'} )
        # Optionally remove the connection_id from your database
    except Exception as e:
        print(f"Error sending message to me {connection_id}: {e}")        


def send_to_one_client(client_connection_id, response_body ):
    apigatewaymanagementapi = boto3.client('apigatewaymanagementapi', endpoint_url=os.getenv('API_GATEWAY_ENDPOINT'))
    print("in send_to_one_client: ", client_connection_id )
    apigatewaymanagementapi.post_to_connection(
        ConnectionId=client_connection_id,
        Data=json.dumps(response_body)
    )


def respond_with_message(message, status):
    return {
        'statusCode': 200,
        'body': json.dumps({'message': message, 'ansStatus': status}),
    }

################not in use now
def is_connection_live(connection_id):
    apigatewaymanagementapi = boto3.client('apigatewaymanagementapi', endpoint_url=os.getenv('API_GATEWAY_ENDPOINT'))

    try:
        # Attempt to send a ping message to the connection
        apigatewaymanagementapi.post_to_connection(
            ConnectionId=connection_id,
            Data=json.dumps({ 'type': 'ping' })  # Sending a simple "ping" message
        )

        # If no error, the connection is live
        return True
    except apigatewaymanagementapi.exceptions.GoneException:
        # 410 Gone indicates the connection is no longer present
        print(f'Connection {connection_id} is no longer live. (server ERROR will be seen on client and its not a problem ).')
        return False
    except Exception as err:
        # Handle other potential errors
        print(f'Failed to send ping to connection {connection_id}:', err)
        raise err