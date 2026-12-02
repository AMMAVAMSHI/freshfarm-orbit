import React from 'react';
import ChatCenter from '../components/ChatCenter';
import * as customerService from '../services/customerService';

const api = {
  getConversations: customerService.getCustomerConversations,
  getMessages: customerService.getCustomerMessages,
  sendMessage: customerService.sendCustomerMessage,
};

export default function Chat() {
  return <ChatCenter api={api} role="CUSTOMER" />;
}
