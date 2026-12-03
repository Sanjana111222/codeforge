import type { StoredProblem } from "../types/problem.js";

export const problems: StoredProblem[] = [
  {
    id: "1",
    slug: "two-sum",
    number: 1,
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    statement:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input has exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" },
    ],
    constraints: [
      "2 ≤ nums.length ≤ 10⁴",
      "-10⁹ ≤ nums[i] ≤ 10⁹",
      "-10⁹ ≤ target ≤ 10⁹",
      "Only one valid answer exists.",
    ],
    stubs: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  // write your code
}
`,
      python: `from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # write your code
        pass
`,
    },
    sampleTests: [
      { id: "t1", description: "nums = [2,7,11,15], target = 9 → [0,1]" },
      { id: "t2", description: "nums = [3,2,4], target = 6 → [1,2]" },
    ],
    hintCount: 3,
    jsEntry: "twoSum",
    cases: [
      { id: "t1", description: "nums = [2,7,11,15], target = 9 → [0,1]", args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: "t2", description: "nums = [3,2,4], target = 6 → [1,2]", args: [[3, 2, 4], 6], expected: [1, 2] },
    ],
    assistant: {
      explanation:
        "You’re given a list of numbers and a target total. Your job is to find the two positions in that list whose values add up to the target. There’s guaranteed to be exactly one pair, and you can’t pick the same index twice.",
      hints: [
        "Brute force would try every pair. That’s fine for tiny arrays, but think about what information you’d want to remember as you walk the array once.",
        "As you visit each number, ask: “Have I already seen the value that would complete the target?” That complementary value is `target - current`.",
        "A hash map from value → index lets you answer that question in constant time while you scan left to right.",
      ],
      optimalApproach:
        "Use a single pass with a hash map. For each index `i`, compute `need = target - nums[i]`. If `need` is already in the map, return `[map[need], i]`. Otherwise store `nums[i] → i`. Time O(n), space O(n).",
      fullSolution: {
        javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
        python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, n in enumerate(nums):
            need = target - n
            if need in seen:
                return [seen[need], i]
            seen[n] = i
        return []`,
      },
    },
  },
  {
    id: "2",
    slug: "valid-parentheses",
    number: 20,
    title: "Valid Parentheses",
    difficulty: "Easy",
    tags: ["String", "Stack"],
    statement:
      "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets are closed by the same type of brackets.\n2. Open brackets are closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([])"', output: "true" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s consists of parentheses only: ()[]{}"],
    stubs: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
  // write your code
}
`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        # write your code
        pass
`,
    },
    sampleTests: [
      { id: "t1", description: '"()" → true' },
      { id: "t2", description: '"(]" → false' },
    ],
    hintCount: 3,
    jsEntry: "isValid",
    cases: [
      { id: "t1", description: '"()" → true', args: ["()"], expected: true },
      { id: "t2", description: '"(]" → false', args: ["(]"], expected: false },
    ],
    assistant: {
      explanation:
        "You’re checking whether a string of brackets is properly matched: every opening bracket must be closed by the matching type, and nesting must be in the right order — like nested boxes that open and close cleanly.",
      hints: [
        "When you see an opening bracket, you’ll need to remember it until its matching closer shows up.",
        "A stack is perfect: push opens, and on a close, pop and check that it matches.",
        "If you ever try to close when the stack is empty, or finish with leftover opens, the string is invalid.",
      ],
      optimalApproach:
        "Scan left to right with a stack. Push opening brackets. On a closing bracket, pop and verify it matches via a map `{')':'(', ']':'[', '}':'{' }`. Valid only if the stack is empty at the end. Time O(n), space O(n).",
      fullSolution: {
        javascript: `function isValid(s) {
  const pair = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);
    else {
      if (stack.pop() !== pair[ch]) return false;
    }
  }
  return stack.length === 0;
}`,
        python: `class Solution:
    def isValid(self, s: str) -> bool:
        pair = {')': '(', ']': '[', '}': '{'}
        stack = []
        for ch in s:
            if ch in '([{':
                stack.append(ch)
            else:
                if not stack or stack.pop() != pair[ch]:
                    return False
        return not stack`,
      },
    },
  },
  {
    id: "3",
    slug: "longest-substring-without-repeating",
    number: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    tags: ["Hash Table", "String", "Sliding Window"],
    statement: "Given a string `s`, find the length of the longest substring without repeating characters.",
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with length 3.',
      },
      { input: 's = "bbbbb"', output: "1", explanation: 'The answer is "b", with length 1.' },
      { input: 's = "pwwkew"', output: "3", explanation: 'The answer is "wke", with length 3.' },
    ],
    constraints: ["0 ≤ s.length ≤ 5×10⁴", "s consists of English letters, digits, symbols and spaces."],
    stubs: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
  // write your code
}
`,
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # write your code
        pass
`,
    },
    sampleTests: [
      { id: "t1", description: '"abcabcbb" → 3' },
      { id: "t2", description: '"pwwkew" → 3' },
    ],
    hintCount: 3,
    jsEntry: "lengthOfLongestSubstring",
    cases: [
      { id: "t1", description: '"abcabcbb" → 3', args: ["abcabcbb"], expected: 3 },
      { id: "t2", description: '"pwwkew" → 3', args: ["pwwkew"], expected: 3 },
    ],
    assistant: {
      explanation:
        "You want the longest stretch of consecutive characters in a string where no character repeats. Order matters — you’re looking at contiguous pieces (substrings), not rearrangements.",
      hints: [
        "Try expanding a window from left to right. When you hit a duplicate, the window’s left edge needs to move.",
        "Track the last index where each character appeared so you know how far to jump the left pointer.",
        "Keep a running max of `right - left + 1` as the window stays valid.",
      ],
      optimalApproach:
        "Sliding window + hash map of last seen indices. Advance `right`. If `s[right]` was seen at index ≥ `left`, set `left = thatIndex + 1`. Update the answer with the window length. Time O(n), space O(min(n, alphabet)).",
      fullSolution: {
        javascript: `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
        python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last = {}
        left = best = 0
        for right, ch in enumerate(s):
            if ch in last and last[ch] >= left:
                left = last[ch] + 1
            last[ch] = right
            best = max(best, right - left + 1)
        return best`,
      },
    },
  },
  {
    id: "4",
    slug: "merge-intervals",
    number: 56,
    title: "Merge Intervals",
    difficulty: "Medium",
    tags: ["Array", "Sorting"],
    statement:
      "Given an array of `intervals` where `intervals[i] = [startᵢ, endᵢ]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation: "Since intervals [1,3] and [2,6] overlap, merge them into [1,6].",
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "[[1,5]]",
        explanation: "Intervals [1,4] and [4,5] are considered overlapping.",
      },
    ],
    constraints: ["1 ≤ intervals.length ≤ 10⁴", "intervals[i].length == 2", "0 ≤ startᵢ ≤ endᵢ ≤ 10⁴"],
    stubs: {
      javascript: `/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
function merge(intervals) {
  // write your code
}
`,
      python: `from typing import List

class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        # write your code
        pass
`,
    },
    sampleTests: [{ id: "t1", description: "[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]]" }],
    hintCount: 3,
    jsEntry: "merge",
    cases: [
      {
        id: "t1",
        description: "[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]]",
        args: [
          [
            [1, 3],
            [2, 6],
            [8, 10],
            [15, 18],
          ],
        ],
        expected: [
          [1, 6],
          [8, 10],
          [15, 18],
        ],
      },
    ],
    assistant: {
      explanation:
        "You’re given time ranges (or number ranges). Some overlap. Merge every overlapping group into one continuous range, and leave the non-overlapping ones alone.",
      hints: [
        "Overlaps are much easier to detect if the intervals are sorted by start time.",
        "Walk the sorted list and keep a “current merged” interval. Decide whether the next one extends it or starts a new one.",
        "Two intervals overlap when the next start is ≤ the current end (including touching endpoints).",
      ],
      optimalApproach:
        "Sort by start ascending. Initialize result with the first interval. For each next interval, if it overlaps the last in result, extend that end to `max(ends)`; otherwise push it. Time O(n log n), space O(n).",
      fullSolution: {
        javascript: `function merge(intervals) {
  if (!intervals.length) return [];
  intervals.sort((a, b) => a[0] - b[0]);
  const out = [intervals[0].slice()];
  for (let i = 1; i < intervals.length; i++) {
    const last = out[out.length - 1];
    const [s, e] = intervals[i];
    if (s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`,
        python: `class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort(key=lambda x: x[0])
        out = [intervals[0][:]]
        for s, e in intervals[1:]:
            if s <= out[-1][1]:
                out[-1][1] = max(out[-1][1], e)
            else:
                out.append([s, e])
        return out`,
      },
    },
  },
  {
    id: "5",
    slug: "median-of-two-sorted-arrays",
    number: 4,
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    statement:
      "Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be `O(log (m+n))`.",
    examples: [
      {
        input: "nums1 = [1,3], nums2 = [2]",
        output: "2.00000",
        explanation: "Merged array = [1,2,3], median is 2.",
      },
      {
        input: "nums1 = [1,2], nums2 = [3,4]",
        output: "2.50000",
        explanation: "Merged array = [1,2,3,4], median is (2 + 3) / 2 = 2.5.",
      },
    ],
    constraints: [
      "nums1.length == m",
      "nums2.length == n",
      "0 ≤ m ≤ 1000",
      "0 ≤ n ≤ 1000",
      "1 ≤ m + n ≤ 2000",
      "-10⁶ ≤ nums1[i], nums2[i] ≤ 10⁶",
    ],
    stubs: {
      javascript: `/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number}
 */
function findMedianSortedArrays(nums1, nums2) {
  // write your code
}
`,
      python: `from typing import List

class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        # write your code
        pass
`,
    },
    sampleTests: [
      { id: "t1", description: "[1,3] + [2] → 2" },
      { id: "t2", description: "[1,2] + [3,4] → 2.5" },
    ],
    hintCount: 3,
    jsEntry: "findMedianSortedArrays",
    cases: [
      { id: "t1", description: "[1,3] + [2] → 2", args: [[1, 3], [2]], expected: 2 },
      { id: "t2", description: "[1,2] + [3,4] → 2.5", args: [[1, 2], [3, 4]], expected: 2.5 },
    ],
    assistant: {
      explanation:
        "You have two already-sorted lists. Together they form one bigger sorted sequence (you don’t have to build it). Find the middle value — or the average of the two middle values if the total length is even. The challenge is doing it fast: logarithmic in the combined length.",
      hints: [
        "Merging then picking the middle is O(m+n). To get O(log(m+n)), you need binary search on partition points, not a linear merge.",
        "Imagine cutting both arrays so the left halves together have the right count of elements for a median, and every left value ≤ every right value.",
        "Always binary-search the cut on the shorter array; derive the other cut from the total length. Adjust when the border elements are out of order.",
      ],
      optimalApproach:
        "Binary search partitions on the smaller array. For a candidate cut `i` in nums1, set `j` so left side has `(m+n+1)//2` elements. Check `maxLeft1 ≤ minRight2` and `maxLeft2 ≤ minRight1`. If not, move the cut. Median is max of lefts (odd) or average of max-left and min-right (even). Time O(log(min(m,n))).",
      fullSolution: {
        javascript: `function findMedianSortedArrays(nums1, nums2) {
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
  const m = nums1.length, n = nums2.length;
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;
    const j = ((m + n + 1) >> 1) - i;
    const maxL1 = i === 0 ? -Infinity : nums1[i - 1];
    const minR1 = i === m ? Infinity : nums1[i];
    const maxL2 = j === 0 ? -Infinity : nums2[j - 1];
    const minR2 = j === n ? Infinity : nums2[j];
    if (maxL1 <= minR2 && maxL2 <= minR1) {
      if ((m + n) % 2 === 0) return (Math.max(maxL1, maxL2) + Math.min(minR1, minR2)) / 2;
      return Math.max(maxL1, maxL2);
    }
    if (maxL1 > minR2) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}`,
        python: `class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        if len(nums1) > len(nums2):
            nums1, nums2 = nums2, nums1
        m, n = len(nums1), len(nums2)
        lo, hi = 0, m
        while lo <= hi:
            i = (lo + hi) // 2
            j = (m + n + 1) // 2 - i
            maxL1 = float('-inf') if i == 0 else nums1[i - 1]
            minR1 = float('inf') if i == m else nums1[i]
            maxL2 = float('-inf') if j == 0 else nums2[j - 1]
            minR2 = float('inf') if j == n else nums2[j]
            if maxL1 <= minR2 and maxL2 <= minR1:
                if (m + n) % 2 == 0:
                    return (max(maxL1, maxL2) + min(minR1, minR2)) / 2
                return float(max(maxL1, maxL2))
            if maxL1 > minR2:
                hi = i - 1
            else:
                lo = i + 1
        return 0.0`,
      },
    },
  },
  {
    id: "6",
    slug: "best-time-to-buy-and-sell-stock",
    number: 121,
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    tags: ["Array", "Dynamic Programming"],
    statement:
      "You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`th day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return `0`.",
    examples: [
      {
        input: "prices = [7,1,5,3,6,4]",
        output: "5",
        explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 5.",
      },
      {
        input: "prices = [7,6,4,3,1]",
        output: "0",
        explanation: "No profitable transaction is possible.",
      },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    stubs: {
      javascript: `/**
 * @param {number[]} prices
 * @return {number}
 */
function maxProfit(prices) {
  // write your code
}
`,
      python: `from typing import List

class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        # write your code
        pass
`,
    },
    sampleTests: [
      { id: "t1", description: "[7,1,5,3,6,4] → 5" },
      { id: "t2", description: "[7,6,4,3,1] → 0" },
    ],
    hintCount: 3,
    jsEntry: "maxProfit",
    cases: [
      { id: "t1", description: "[7,1,5,3,6,4] → 5", args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { id: "t2", description: "[7,6,4,3,1] → 0", args: [[7, 6, 4, 3, 1]], expected: 0 },
    ],
    assistant: {
      explanation:
        "Stock prices over consecutive days are given. You may buy once and sell once later. Maximize sell − buy. If prices only fall, the answer is zero.",
      hints: [
        "You don’t need every pair — only the best sell relative to the cheapest buy so far.",
        "Track the minimum price seen as you scan left to right.",
        "At each day, profit if you sold today is `price - minSoFar`. Keep the max of those.",
      ],
      optimalApproach:
        "One pass: maintain `minPrice` and `best`. For each price, update `best = max(best, price - minPrice)` and `minPrice = min(minPrice, price)`. Time O(n), space O(1).",
      fullSolution: {
        javascript: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}`,
        python: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        min_price, best = float('inf'), 0
        for p in prices:
            min_price = min(min_price, p)
            best = max(best, p - min_price)
        return best`,
      },
    },
  },
];
