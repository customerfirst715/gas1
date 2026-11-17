import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getDeviceNumberMap, sortDevicesByAge } from '../src/deviceOrder.js';

const device = (id: string, firstSeen: string, lastSeen: string) => ({ id, firstSeen, lastSeen });

describe('stable device numbering', () => {
    test('numbers devices oldest-first by firstSeen', () => {
        const devices = [
            device('c', '2026-01-03T00:00:00.000Z', '2026-01-03T00:00:00.000Z'),
            device('a', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'),
            device('b', '2026-01-02T00:00:00.000Z', '2026-01-02T00:00:00.000Z'),
        ];
        const map = getDeviceNumberMap(devices);
        assert.equal(map.get('a'), 1);
        assert.equal(map.get('b'), 2);
        assert.equal(map.get('c'), 3);
    });

    test('a reconnect (new lastSeen) does not change device numbers', () => {
        const before = [
            device('a', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'),
            device('b', '2026-01-02T00:00:00.000Z', '2026-01-02T00:00:00.000Z'),
            device('c', '2026-01-03T00:00:00.000Z', '2026-01-03T00:00:00.000Z'),
        ];
        const beforeMap = getDeviceNumberMap(before);

        // Device 'a' reconnects: only lastSeen moves to now.
        const after = [
            device('a', '2026-01-01T00:00:00.000Z', '2026-11-17T12:00:00.000Z'),
            device('b', '2026-01-02T00:00:00.000Z', '2026-01-02T00:00:00.000Z'),
            device('c', '2026-01-03T00:00:00.000Z', '2026-01-03T00:00:00.000Z'),
        ];
        const afterMap = getDeviceNumberMap(after);

        assert.equal(beforeMap.get('a'), afterMap.get('a'));
        assert.equal(beforeMap.get('b'), afterMap.get('b'));
        assert.equal(beforeMap.get('c'), afterMap.get('c'));
    });

    test('sortDevicesByAge keeps insertion-ish order by firstSeen, not lastSeen', () => {
        const sorted = sortDevicesByAge([
            device('c', '2026-01-03T00:00:00.000Z', '2026-01-03T00:00:00.000Z'),
            device('a', '2026-01-01T00:00:00.000Z', '2026-11-01T00:00:00.000Z'),
            device('b', '2026-01-02T00:00:00.000Z', '2026-01-02T00:00:00.000Z'),
        ]);
        assert.deepEqual(sorted.map(d => d.id), ['a', 'b', 'c']);
    });

    test('legacy records without firstSeen fall back to lastSeen', () => {
        const sorted = sortDevicesByAge([
            { id: 'b', lastSeen: '2026-01-02T00:00:00.000Z' },
            { id: 'a', lastSeen: '2026-01-01T00:00:00.000Z' },
        ]);
        assert.deepEqual(sorted.map(d => d.id), ['a', 'b']);
    });

    test('ties are broken deterministically by id', () => {
        const map = getDeviceNumberMap([
            device('z', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'),
            device('a', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'),
        ]);
        assert.equal(map.get('a'), 1);
        assert.equal(map.get('z'), 2);
    });
});
