<script setup lang="ts">
import type { ArxPage } from '~/utils/arxModel'

// A stand-in shop page: a product behind the site's "verify you're human" check, the kind
// of step only a person can do. Past the check it shows the product, its sizes and Add to
// cart. Targets are `captcha:check`, `product:size:<size>` and `product:add`.
defineProps<{ page: Extract<ArxPage, { kind: 'product' }> }>()
</script>

<template>
  <div class="product-site">
    <header class="product-site__bar"><b>{{ page.shop }}</b><span>Boots</span><em>Cart{{ page.added ? ' (1)' : '' }}</em></header>
    <Transition name="product" mode="out-in">
      <div v-if="page.check !== 'passed'" key="check" class="human">
        <h1>One more step</h1>
        <p>{{ page.shop }} needs to check that you're a person before you go on.</p>
        <span class="human__box" data-arx="captcha">
          <i class="human__check" :class="`is-${page.check}`" data-arx="captcha:check" />
          <b>I'm not a robot</b>
          <small>Human check</small>
        </span>
      </div>
      <div v-else key="product" class="product">
        <div class="product__picture">
          <i />
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <path d="M70 54a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v40c0 8 4 12 12 15l24 9c11 4 16 12 16 22v10H70z" fill="#8a5a3c" />
            <path d="M70 54a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v8H70z" fill="#a8744f" />
            <path d="M150 119c12 4 20 12 20 23v8h-32c0-14 3-24 12-31z" fill="#6f452c" />
            <path d="M103 76h15M103 90h15M107 104h15" fill="none" stroke="#eadfce" stroke-width="4" stroke-linecap="round" />
            <rect x="66" y="148" width="108" height="12" rx="5" fill="#2f2a26" />
          </svg>
        </div>
        <div class="product__details">
          <small>Hiking boots</small>
          <h1>{{ page.name }}</h1>
          <b class="product__price">{{ page.price }}</b>
          <p>Waterproof leather, a grippy sole and a padded collar for long days on the trail.</p>
          <span class="product__label">Size</span>
          <span class="product__sizes">
            <i v-for="size in page.sizes" :key="size" :class="{ 'is-on': page.size === size }" :data-arx="`product:size:${size}`">{{ size }}</i>
          </span>
          <span class="product__add" :class="{ 'is-added': page.added }" data-arx="product:add">{{ page.added ? 'Added to cart' : 'Add to cart' }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.product-site {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #fff;
  color: #1d1d1f;
  font-size: 14px;
  line-height: 1.5;
}

.product-site :where(b, h1) {
  color: inherit;
}

.product-site :where(h1, p) {
  margin: 0;
}

.product-site__bar {
  display: flex;
  gap: 14px;
  align-items: baseline;
  padding: 16px 40px;
  border-bottom: 1px solid #e5e7eb;
  color: #6b7280;
}

.product-site__bar b {
  color: #2f7d4f;
  font-size: 20px;
}

.product-site__bar em {
  margin-left: auto;
  font-style: normal;
}

.product-enter-active,
.product-leave-active {
  transition: opacity .2s;
}

.product-enter-from,
.product-leave-to {
  opacity: 0;
}

/* The check: a short explanation and a box to tick. */
.human {
  display: grid;
  gap: 10px;
  justify-items: center;
  padding: 110px 40px 0;
  text-align: center;
}

.human h1 {
  font-size: 26px;
}

.human p {
  max-width: 380px;
  color: #6b7280;
}

.human__box {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 14px;
  align-items: center;
  width: 300px;
  margin-top: 16px;
  padding: 18px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #f9fafb;
  text-align: left;
}

.human__box b {
  font-weight: 500;
}

.human__box small {
  color: #9ca3af;
  font-size: 10px;
}

.human__check {
  box-sizing: border-box;
  width: 26px;
  height: 26px;
  border: 2px solid #9ca3af;
  border-radius: 4px;
  background: #fff;
}

.human__check.is-checking {
  border-color: #d1d5db;
  border-top-color: #2f7d4f;
  border-radius: 50%;
  background: none;
  animation: human-spin .7s linear infinite;
}

@keyframes human-spin {
  to { transform: rotate(360deg); }
}

.product {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 320px);
  gap: 48px;
  align-items: start;
  justify-content: center;
  padding: 44px 32px 0;
}

/* A plain picture of the product: a boot standing on the ground. */
.product__picture {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 14px;
  background: linear-gradient(#eef3ee, #dfe8df);
}

.product__picture i {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 22%;
  background: #cfdccf;
}

.product__picture svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.product__details {
  display: grid;
  gap: 8px;
  justify-items: start;
}

.product__details small {
  color: #6b7280;
}

.product__details h1 {
  font-size: 26px;
  line-height: 1.2;
}

.product__price {
  font-size: 18px;
}

.product__details p {
  color: #4b5563;
}

.product__label {
  margin-top: 8px;
  font-size: 13px;
  font-weight: 600;
}

.product__sizes {
  display: flex;
  gap: 8px;
}

.product__sizes i {
  padding: 7px 13px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  font-style: normal;
  transition: border-color .15s, background .15s, box-shadow .15s;
}

.product__sizes i.is-on {
  border-color: #2f7d4f;
  background: #eef6f0;
  box-shadow: 0 0 0 1px #2f7d4f;
}

.product__add {
  margin-top: 10px;
  padding: 10px 22px;
  border-radius: 7px;
  background: #2f7d4f;
  color: #fff;
  font-weight: 600;
  transition: background .2s;
}

.product__add.is-added {
  background: #e5efe8;
  color: #2f7d4f;
}
</style>
