// Post-Auction & Fulfillment Service — Kafka topic registry.
//
// This service consumes upstream auction/user/catalog events and publishes
// the Service 4 topics defined in the shared kafka-queue contract.

module.exports = {
  consumedTopics: {
    AUCTION_SESSION_STARTED: "auction.session.started",
    USER_BUYER_REGISTERED: "user.buyer.registered",
    USER_MEMBER_REGISTERED: "user.member.registered",
    CATALOG_BASKET_CREATED: "catalog.basket.created",
    CATALOG_PUBLISHED: "catalog.published",
    BID_BASKET_SOLD: "bid.basket.sold",
    BID_BASKET_UNSOLD: "bid.basket.unsold",
    BID_ALL_BASKETS_FINALIZED: "bid.all.baskets.finalized"
  },
  publishedTopics: {
    BID_PAYMENT_CONFIRMED: "bid.payment.confirmed",
    BID_BASKET_SALE_COMPLETED: "bid.basket.sale.completed",
    FULFILLMENT_PICKUP_SCHEDULED: "fulfillment.pickup.scheduled",
    FULFILLMENT_CAPTAIN_PAYMENT_CALCULATED: "fulfillment.captain.payment.calculated",
    AUCTION_CLOSED: "auction.closed"
  }
};
